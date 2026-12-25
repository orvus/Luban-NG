import { cloneDeep, includes } from 'lodash';
import * as THREE from 'three';
import { v4 as uuid } from 'uuid';
import { Box2, Group } from 'three';

import { ObjectReference, Origin, OriginType, RectangleWorkpieceReference } from '../constants/coordinate';
import { MINIMUM_WIDTH_AND_HEIGHT } from '../constants';
import log from '../lib/log';
import ModelGroup from '../models/ModelGroup';
import {
    MATERIAL_SELECTED,
    createToolpathMaterial,
} from '../workers/ShaderMaterial/ToolpathRendererMeterial';
import { ToolpathLineColor } from './toolpathColors';
import {
    FAILED,
    getToolPathType,
    IDLE,
    RUNNING,
    SUCCESS,
    WARNING,
} from './utils';
import SvgModel from '../models/SvgModel';

interface GenerateToolPathTask {
    taskId: string;
    modelId: string;
    headType: 'laser' | 'cnc';
    visible: boolean;
    data: object;
}

class ToolPath {
    public id: string;

    public name: string;

    public baseName: string;

    public type; // image, vector, image3d

    public useLegacyEngine = false;

    public status = IDLE; // idle, running, success, warning, failed

    public check = true;

    public visible = true;

    // Threejs Obj
    public object = new Group();

    public visibleModelIDs = [];

    // { modelID, meshObj, toolPathFile, status}
    public modelMap = new Map();

    // Drawing layers are selection aids. These object IDs remain fixed if a
    // layer moves or an object disappears, until the user removes the link.
    private modelIDs: string[];

    public dependsOn: string[] = [];

    public pendingTaskId: string | null = null;

    public gcodeConfig;

    public colorFilter: Array<{ role: 'fill' | 'stroke'; hex: string }> = [];

    public previewColor: ToolpathLineColor | null = null;

    private appliedPreviewColorKey = '';

    private previewMaterialReady = false;

    public toolParams;

    public materials;
    private origin: Origin;
    private referenceBox: Box2;

    public lastConfigJson = '';

    public modelGroup: ModelGroup;

    public constructor(options) {
        const {
            id,
            name,
            baseName,
            headType,
            type,
            useLegacyEngine = false,
            visible = true,
            check = true,
            modelMode,
            visibleModelIDs,
            modelIDs,
            gcodeConfig,
            colorFilter = [],
            previewColor = null,
            toolParams = {},
            materials = {},
            origin = {
                type: OriginType.Workpiece,
                reference: RectangleWorkpieceReference.Center,
                referenceMetadata: {},
            },
            modelGroup,
        } = options;

        this.id = id || uuid();
        this.name = name;
        this.baseName = baseName;
        this.headType = headType;
        this.modelMode = modelMode;
        this.type = type;
        this.status = IDLE;
        this.useLegacyEngine = useLegacyEngine;
        // A tool path saved with its eye closed stays off, as updateState sets it.
        this.visible = visible;
        this.check = check;
        this.object.visible = visible;
        // modelIDs lists every linked model, hidden ones too. visibleModelIDs
        // leaves hidden models out; files without modelIDs still use it.
        const linked = modelIDs ?? visibleModelIDs;
        this.visibleModelIDs = Array.isArray(linked) ? [...new Set(linked)] : [];
        // Never silently promote an invalid required step to optional on import.
        // An empty ID is unresolved and can be removed in the required-step UI.
        const dependencies = options.dependsOn === undefined ? [] : options.dependsOn;
        this.dependsOn = Array.isArray(dependencies)
            ? [...new Set(dependencies.map(ref => (typeof ref === 'string' ? ref : '')))] : [''];

        for (const modelID of this.visibleModelIDs) {
            this.modelMap.set(modelID, {
                meshObj: null,
                status: IDLE,
                toolPathFile: null,
            });
        }

        this.gcodeConfig = cloneDeep({ ...gcodeConfig });
        this.colorFilter = Array.isArray(colorFilter) ? colorFilter.map(entry => ({ ...entry })) : [];
        this.previewColor = Array.isArray(previewColor) ? [previewColor[0], previewColor[1], previewColor[2]] : null;
        this.toolParams = cloneDeep({ ...toolParams });
        this.modelGroup = modelGroup;

        this.materials = { ...materials };
        this.origin = { ...origin };
        // Repair the legacy material-test format only once, on import.
        if (!modelIDs) {
            this.reconcileLinkedModels();
        }
        this.modelIDs = [...this.modelMap.keys()];

        this.checkoutToolPathStatus();
    }

    private uploadNameOf(model): string {
        if (!model) {
            return '';
        }
        const fromResource = model.resource && model.resource.originalFile && model.resource.originalFile.name;
        return fromResource || model.uploadName || '';
    }

    private sameModelIds(left: string[], right: string[]) {
        return left.length === right.length && left.every((id) => right.includes(id));
    }

    // Saved material tests kept each toolpath's speed, but every id list pointed
    // at the first label. baseName is the file that should be cut. A name like
    // "Text 1-Text 9" is the whole label group.
    private reconcileLinkedModels() {
        const models = this.modelGroup && this.modelGroup.models;
        if (!models || models.length === 0) {
            return;
        }

        let ids = [];
        const range = /^(.*) (\d+)-\1 (\d+)$/.exec(this.name || '');
        if (range) {
            const prefix = range[1];
            const start = Number(range[2]);
            const end = Number(range[3]);
            for (let n = start; n <= end; n++) {
                const model = models.find((item) => item.modelName === `${prefix} ${n}`);
                if (model) {
                    ids.push(model.modelID);
                }
            }
            if (ids.length !== (end - start + 1)) {
                ids = [];
            }
        }

        if (ids.length === 0 && this.baseName) {
            const named = models.find((item) => this.uploadNameOf(item) === this.baseName);
            // Check every linked model. A hidden model is still linked; it is
            // only left out of visibleModelIDs.
            const linkedUploads = [...this.modelMap.keys()].map((id) => {
                const model = models.find((item) => item.modelID === id);
                return this.uploadNameOf(model);
            });
            if (named && !linkedUploads.includes(this.baseName)) {
                ids = [named.modelID];
            }
        }

        if (ids.length === 0 || this.sameModelIds(ids, this.visibleModelIDs)) {
            return;
        }

        const next = new Map();
        for (const id of ids) {
            next.set(id, {
                meshObj: null,
                status: IDLE,
                toolPathFile: null,
            });
        }
        this.modelMap = next;
        this.visibleModelIDs = ids;
        if (this.status === SUCCESS) {
            this.status = WARNING;
        }
    }

    private refreshVisibleModels() {
        this.visibleModelIDs = this.modelGroup.models
            .filter((model) => {
                return (
                    this.modelMap.has(model.modelID) && model.visible === true
                );
            })
            .map((model) => {
                return model.modelID;
            });
    }

    public getState() {
        this.refreshVisibleModels();
        return {
            id: this.id,
            headType: this.headType,
            name: this.name,
            baseName: this.baseName,
            type: this.type,
            useLegacyEngine: this.useLegacyEngine,
            status: this.status,
            check: this.check,
            visible: this.visible,
            deleteModel: this.deleteModel,
            modelMap: this.modelMap,
            modelMode: this.modelMode,
            // object: this.object,
            visibleModelIDs: this.visibleModelIDs,
            modelIDs: [...this.modelIDs],
            dependsOn: [...this.dependsOn],
            toolPathFiles: this.visibleModelIDs.map(
                (v) => this.modelMap.get(v)?.toolPathFile
            ),
            gcodeConfig: cloneDeep(this.gcodeConfig),
            colorFilter: this.colorFilter.map(entry => ({ ...entry })),
            previewColor: this.previewColor ? [...this.previewColor] : null,
            toolParams: cloneDeep(this.toolParams),
            materials: {
                ...this.materials,
            },
        };
    }

    public updateStatus(status) {
        this.status = status;
    }

    public setWarningStatus() {
        this.status = WARNING;
    }

    public hasVisibleModels() {
        this.refreshVisibleModels();
        return this.visibleModelIDs.length > 0;
    }

    public updateState(toolPath) {
        const {
            name = this.name,
            check = this.check,
            visible = this.visible,
            useLegacyEngine = this.useLegacyEngine,
            gcodeConfig = this.gcodeConfig,
            colorFilter = this.colorFilter,
            previewColor = this.previewColor,
            toolParams = this.toolParams,
            materials = this.materials,
            visibleModelIDs = this.visibleModelIDs,
        } = toolPath;
        if (toolPath.dependsOn) {
            this.dependsOn = [...toolPath.dependsOn];
        }
        if (toolPath.modelIDs && !this.sameModelIds(toolPath.modelIDs, this.modelIDs)) {
            this.invalidateCalculation();
            this.modelIDs = [...toolPath.modelIDs];
            this.modelMap = new Map(this.modelIDs.map(id => [id, {
                meshObj: null, status: IDLE, toolPathFile: null
            }]));
        }
        this.name = name;
        this.check = check;
        this.visible = visible;
        this.useLegacyEngine = useLegacyEngine;
        this.object.visible = visible;

        this.visibleModelIDs = visibleModelIDs;
        this.gcodeConfig = cloneDeep(gcodeConfig);
        this.colorFilter = Array.isArray(colorFilter) ? colorFilter.map(entry => ({ ...entry })) : [];
        if (Array.isArray(previewColor)) {
            this.previewColor = [previewColor[0], previewColor[1], previewColor[2]];
        }
        this.toolParams = cloneDeep(toolParams);
        this.materials = {
            ...materials,
        };

        this.checkoutToolPathStatus();
    }

    public setOrigin(origin: Origin): void {
        this.origin = origin;

        this.checkoutToolPathStatus();
    }

    public setReferenceBox(box: Box2): void {
        this.referenceBox = box;

        this.checkoutToolPathStatus();
    }

    private _getModels(): SvgModel[] {
        const models = this.modelGroup.getModels<SvgModel>();
        return models.filter((model) => {
            return (
                includes(this.visibleModelIDs, model.modelID) && model.visible
            );
        });
    }

    public deleteModel(modelId) {
        this.visibleModelIDs = this.visibleModelIDs.filter(
            (v) => v !== modelId
        );
        const modelObj = this.modelMap.get(modelId);
        modelObj.meshObj && this.object && this.object.remove(modelObj.meshObj);
        this.modelMap.delete(modelId);
        this.modelIDs = this.modelIDs.filter(id => id !== modelId);
    }

    public getBoundingBox(): Box2 {
        const bbox = new Box2();

        const selectModels = this._getModels();

        for (const model of selectModels) {
            model.computeBoundingBox();

            bbox.expandByPoint(model.boundingBox.min);
            bbox.expandByPoint(model.boundingBox.max);
        }

        return bbox;
    }

    /**
     * Generate toolpath task to server, need to call `commitToolPathTaskArray`
     */
    public getGenerateToolPathTask(): GenerateToolPathTask | null {
        this.checkoutToolPathStatus();
        if (!this.visible || this.status === SUCCESS || !this.visibleModelIDs.length) {
            return null;
        }
        const taskInfos = this.getSelectModelsAndToolPathInfo();
        const types = getToolPathType(taskInfos);
        if (types.length !== 1 || types[0] !== this.type) {
            return null;
        }
        const data = [];

        for (let i = 0; i < taskInfos.length; i++) {
            const taskInfo = taskInfos[i];
            if (taskInfo.visible && this.modelMap.get(taskInfo.modelID)) {
                data.push(taskInfo);
                this.modelMap.get(taskInfo.modelID).status = RUNNING;
            }
        }
        if (data.length === 0) {
            // if all the model in toolpath is invisible, do not generate toolpath
            return null;
        }

        // The worker echoes this token. A stable operation ID cannot identify
        // which revision of its drawing/parameters a late response belongs to.
        this.pendingTaskId = uuid();
        const task = {
            taskId: this.pendingTaskId,
            modelId: '',
            headType: this.headType,
            visible: this.visible,
            data: data
        };

        this.checkoutStatus();
        return task;
    }

    private _getModelTaskInfos() {
        const selectModels = this._getModels();

        const modelInfos = selectModels
            .map((model) => model.getTaskInfo())
            .map((info) => {
                if (!info.transformation.width) {
                    info.transformation.width = MINIMUM_WIDTH_AND_HEIGHT;
                }
                if (!info.transformation.height) {
                    info.transformation.height = MINIMUM_WIDTH_AND_HEIGHT;
                }
                return {
                    visible: info.visible,
                    modelID: info.modelID,
                    headType: info.headType,
                    sourceType: info.sourceType,
                    mode: info.mode,
                    sourceHeight: info.sourceHeight,
                    sourceWidth: info.sourceWidth,
                    originalName: info.originalName,
                    uploadName: info.uploadName,
                    transformation: info.transformation,
                    config: info.config,
                    processImageName: info.processImageName
                };
            });

        return modelInfos;
    }

    public getSelectModelsAndToolPathInfo() {
        const modelInfos = this._getModelTaskInfos();

        // Deal with origin, if origin type is object, we add offsets to the model transformation here
        if (this.referenceBox && this.origin.type === OriginType.Object) {
            const box = this.referenceBox;

            for (const modelInfo of modelInfos) {
                switch (this.origin.reference) {
                    case ObjectReference.Center: {
                        modelInfo.transformation.positionX -= (box.min.x + box.max.x) * 0.5;
                        modelInfo.transformation.positionY -= (box.min.y + box.max.y) * 0.5;
                        break;
                    }
                    case ObjectReference.BottomLeft: {
                        modelInfo.transformation.positionX -= box.min.x;
                        modelInfo.transformation.positionY -= box.min.y;
                        break;
                    }
                    case ObjectReference.BottomRight: {
                        modelInfo.transformation.positionX -= box.max.x;
                        modelInfo.transformation.positionY -= box.min.y;
                        break;
                    }
                    case ObjectReference.TopLeft: {
                        modelInfo.transformation.positionX -= box.min.x;
                        modelInfo.transformation.positionY -= box.max.y;
                        break;
                    }
                    case ObjectReference.TopRight: {
                        modelInfo.transformation.positionX -= box.max.x;
                        modelInfo.transformation.positionY -= box.max.y;
                        break;
                    }
                    default:
                        break;
                }
            }
        }

        // FIXME
        // diameter is required by LunarTPP, or it won't work properly
        this.materials.diameter = this.materials.diameter || 0;

        const taskInfos = [];
        for (let i = 0; i < modelInfos.length; i++) {
            const taskInfo = {
                ...modelInfos[i],
                type: this.type,
                useLegacyEngine: this.useLegacyEngine,
                gcodeConfig: this.gcodeConfig,
                colorFilter: this.colorFilter,
                toolParams: this.toolParams,
                materials: this.materials,
            };

            taskInfos.push(taskInfo);
        }

        return taskInfos;
    }

    /**
     * Handle listening failed
     * @param taskResult
     */
    public onGenerateToolpathFailed(taskResult) {
        for (let i = 0; i < taskResult.data.length; i++) {
            const modelMapResult = this.modelMap.get(
                taskResult.data[i].modelID
            );
            modelMapResult && (modelMapResult.status = FAILED);
        }

        this.checkoutStatus();
    }

    public onGenerateToolpathFinail() {
        this.checkoutStatus();
        this.pendingTaskId = null;
        this.removeAllNonMeshObj();
    }

    public onGenerateToolpathModel(model, filename, renderResult) {
        const modelMapResult = this.modelMap.get(model.modelID);
        if (modelMapResult) {
            modelMapResult.status = SUCCESS;
            modelMapResult.toolPathFile = filename;

            const oldMeshObj = modelMapResult.meshObj;
            oldMeshObj && this.object.remove(oldMeshObj);
            const toolPathObj3D = this.renderToolpathObj(renderResult);

            modelMapResult.meshObj = toolPathObj3D;
            this.object.add(toolPathObj3D);
        }
    }

    public removeAllNonMeshObj() {
        const reObjs = [];
        for (const child of this.object.children) {
            let removed = true;
            for (const value of this.modelMap.values()) {
                if (value.meshObj === child) {
                    removed = false;
                }
            }
            if (removed) {
                reObjs.push(child);
            }
        }
        if (reObjs.length > 0) {
            log.warn('Toolpath has abnormal threejs object');
        }
        for (const reObj of reObjs) {
            this.object.remove(reObj);
        }
    }

    public checkoutStatus() {
        const values = [];
        for (const visibleModelID of this.getState().visibleModelIDs) {
            values.push(this.modelMap.get(visibleModelID));
        }
        if (values.find((v) => v.status === RUNNING)) {
            this.status = RUNNING;
        }
        if (
            values.filter((v) => v.status === SUCCESS).length === values.length
        ) {
            this.status = SUCCESS;
        }
        if (values.find((v) => v.status === FAILED)) {
            this.status = FAILED;
        }
    }

    public invalidateCalculation() {
        this.pendingTaskId = null;
        this.status = WARNING;
        this.clearModelObjects();
        for (const value of this.modelMap.values()) {
            value.status = WARNING;
            value.toolPathFile = null;
        }
    }

    public checkoutToolPathStatus() {
        this.refreshVisibleModels();
        const taskInfos = this.getSelectModelsAndToolPathInfo();
        // Z offsets between tools affect file assembly, not cutter geometry.
        const lastConfigJson = JSON.stringify(
            [this.visible, this.dependsOn, this.modelIDs, taskInfos],
            (key, value) => (key === 'toolChangeZOffset' ? undefined : value)
        );

        if (this.lastConfigJson !== lastConfigJson) {
            this.invalidateCalculation();
            this.lastConfigJson = lastConfigJson;
        }

        if (taskInfos.length !== this.visibleModelIDs.length) {
            this.status = WARNING;
        }

        if (!taskInfos.length) {
            this.status = FAILED;
            return;
        } else if (!taskInfos.find((v) => v.visible)) {
            this.status = WARNING;
        }

        const types = getToolPathType(taskInfos);
        if (types.length !== 1 || types[0] !== this.type) {
            console.error('Inconsistent models types for tool path');
            this.status = FAILED;
        }
    }

    public applyPreviewColorToLines() {
        if (this.headType !== 'cnc' || !this.previewColor) {
            return;
        }
        const key = this.previewColor.join(',');
        if (this.appliedPreviewColorKey === key && this.previewMaterialReady) {
            return;
        }
        const colorChanged = this.appliedPreviewColorKey !== key;
        const [red, green, blue] = this.previewColor;
        this.object.traverse((child) => {
            const line = child as THREE.Line;
            const geometry = line.geometry;
            const gCodes = geometry && geometry.getAttribute('a_g_code');
            const colors = geometry && geometry.getAttribute('a_color');
            if (!gCodes || !colors) {
                return;
            }
            if (colorChanged) {
                for (let i = 0; i < gCodes.count; i++) {
                    if (gCodes.getX(i) === 0) {
                        continue;
                    }
                    colors.setXYZ(i, red, green, blue);
                }
                colors.needsUpdate = true;
            }
            const uniforms = line.material && line.material.uniforms;
            const keepsHue = uniforms && uniforms.u_keep_hue && uniforms.u_keep_hue.value;
            if (line.material === MATERIAL_SELECTED || !keepsHue) {
                const selected = uniforms && uniforms.u_selected && uniforms.u_selected.value;
                line.material = createToolpathMaterial(!!selected, true);
            }
        });
        this.appliedPreviewColorKey = key;
        this.previewMaterialReady = true;
    }

    private coloredLineBytes(colors, gCodes) {
        const source = colors instanceof Uint8Array ? colors : new Uint8Array(colors);
        if (this.headType !== 'cnc' || !this.previewColor) {
            return source;
        }
        const bytes = new Uint8Array(source);
        const [red, green, blue] = this.previewColor;
        for (let i = 0; i < gCodes.length; i++) {
            if (gCodes[i] === 0) {
                continue;
            }
            bytes[i * 3] = red;
            bytes[i * 3 + 1] = green;
            bytes[i * 3 + 2] = blue;
        }
        return bytes;
    }

    public renderToolpathObj(renderResult) {
        const {
            headType,
            movementMode,
            isRotate,
            isSelected,
            positions,
            gCodes,
            colors,
            positionX,
            positionY,
            rotationB,
        } = renderResult;

        const bufferGeometry = new THREE.BufferGeometry();
        const positionAttribute = new THREE.Float32BufferAttribute(
            positions.send,
            3
        );
        const gCodeAttribute = new THREE.Float32BufferAttribute(gCodes.send, 1);
        const colorBytes = this.coloredLineBytes(colors.send, gCodes.send);
        if (this.previewColor) {
            this.appliedPreviewColorKey = this.previewColor.join(',');
            this.previewMaterialReady = headType === 'cnc';
        }
        const colorsAttribute = new THREE.Uint8BufferAttribute(colorBytes, 3);
        colorsAttribute.normalized = true;
        bufferGeometry.setAttribute('position', positionAttribute);
        bufferGeometry.setAttribute('a_g_code', gCodeAttribute);
        bufferGeometry.setAttribute('a_color', colorsAttribute);

        const material = createToolpathMaterial(!!isSelected, headType === 'cnc');
        let obj;
        if (headType === 'laser') {
            if (movementMode === 'greyscale-dot') {
                obj = new THREE.Points(bufferGeometry, material);
            } else {
                obj = new THREE.Line(bufferGeometry, material);
            }
        } else {
            obj = new THREE.Line(bufferGeometry, material);
        }
        if (isSelected) {
            obj.material.uniforms.u_selected.value = true;
        } else {
            obj.material.uniforms.u_selected.value = false;
        }
        obj.position.set(isRotate ? 0 : positionX, positionY, 0);
        if (rotationB) {
            obj.rotation.y = (rotationB / 180) * Math.PI;
        }
        obj.scale.set(1, 1, 1);
        return obj;
    }

    public removeToolPathObject() {
        for (const value of this.modelMap.values()) {
            value.meshObj && this.object.remove(value.meshObj);
            value.status = WARNING;
        }
    }

    public clearModelObjects() {
        // Selection highlighting can clone the group, so child identities
        // are not guaranteed to match modelMap after a selection change.
        this.object.remove(...this.object.children.slice());
        for (const value of this.modelMap.values()) {
            value.meshObj = null;
        }
    }
}

export default ToolPath;
