import * as THREE from 'three';
import { Box2, Box3 } from 'three';

import { DATA_PREFIX, DEFAULT_LUBAN_HOST, HEAD_LASER } from '../constants';
import { Origin } from '../constants/coordinate';
import { ViewPathRenderer } from '../lib/renderer/ViewPathRenderer';
import { SolidSimRenderer } from '../lib/renderer/SolidSimRenderer';
import { generateModelDefaultConfigs } from '../models/ModelInfoUtils';
import ThreeModel from '../models/ThreeModel';
import ToolPath from './ToolPath';
import { operationIssues } from './operationPlan';
import { ToolpathLineColor, unusedToolpathLineColor } from './toolpathColors';
import { SUCCESS, createToolPathNameByType, getModelsByToolPathType, getToolPathType } from './utils';

class ToolPathGroup {
    public toolPaths: ToolPath[] = [];

    private revisions = new Map<string, string>();

    public selectedToolPathArray = [];

    public modelGroup;

    public headType;

    private updatedCallback;

    public object = new THREE.Group();

    public toolPathObjects = new THREE.Group();

    public simulationObjects = new THREE.Group();

    /** Fast heightfield mesh preview (always-on unless a solid sim exists). */
    public meshPreviewObject = null;

    /** Solid Boolean carve result (toggled via Simulation checkbox). */
    public solidSimObject = null;

    public materialsObject = null;

    public thumbnail = '';

    private origin: Origin;

    public constructor(modelGroup, headType) {
        this.modelGroup = modelGroup;
        this.headType = headType;

        this.object.add(this.toolPathObjects);
        this.object.add(this.simulationObjects);

        this.object.visible = false;
    }

    private _updated() {
        this.updatedCallback && this.updatedCallback();
    }

    /**
     * Used to show toolpath group objects in process canvas after preview models
     */
    public show() {
        this.object.visible = true;
    }

    public get count() {
        return this.toolPaths.length + 1;
    }

    public get isSingleSelected() {
        return this.toolPaths && this.selectedToolPathArray.length === 1;
    }

    public get firstSelectedToolpath() {
        return this.toolPaths && this.toolPaths.find(v => v.id === this.selectedToolPathArray[0]);
    }

    /**
     * Used to show model group objects in process canvas before preview models
     */
    public hide() {
        this.object.visible = false;
        this.simulationObjects.visible = false;
    }

    public showToolpathObjects(show: boolean, showWood: boolean): void {
        this.toolPathObjects.visible = show;
        showWood && (this.simulationObjects.visible = show);
    }

    public hasSolidSimulation(): boolean {
        return !!this.solidSimObject;
    }

    /**
     * Heightfield mesh preview: visible when no solid sim exists.
     * While a solid sim is available the mesh stays off regardless of `show`.
     */
    public showMeshPreview(show: boolean): void {
        if (!this.meshPreviewObject) {
            return;
        }
        if (this.solidSimObject) {
            this.meshPreviewObject.visible = false;
            return;
        }
        this.simulationObjects.visible = true;
        this.meshPreviewObject.visible = show;
    }

    /** Toggle solid Boolean simulation visibility. */
    public showSolidSimulation(show: boolean): void {
        if (!this.solidSimObject) {
            return;
        }
        this.simulationObjects.visible = true;
        this.solidSimObject.visible = show;
        // Mesh preview stays disabled while solid result exists
        if (this.meshPreviewObject) {
            this.meshPreviewObject.visible = false;
        }
    }

    /** @deprecated Prefer showSolidSimulation — kept for callers that hide any sim overlay. */
    public showSimulationObject(show: boolean): void {
        if (this.solidSimObject) {
            this.showSolidSimulation(show);
            return;
        }
        this.showMeshPreview(show);
    }

    public clearSolidSimulation(): void {
        if (this.solidSimObject) {
            this.simulationObjects.remove(this.solidSimObject);
            this.solidSimObject = null;
        }
    }

    public clearMeshPreview(): void {
        if (this.meshPreviewObject) {
            this.simulationObjects.remove(this.meshPreviewObject);
            this.meshPreviewObject = null;
        }
    }

    public setUpdatedCallBack(updatedCallback) {
        this.updatedCallback = updatedCallback;
    }

    // Select
    public selectToolPathById(toolPathId = null) {
        if (!toolPathId) {
            this.selectedToolPathArray = [];
        } else {
            this.selectedToolPathArray = [toolPathId];
        }
        this.addSelectedToolpathColor();
        this._updated();
    }

    // Unselect when selected id === toolPathId
    public selectToolPathId(toolPathId) {
        if (this.selectedToolPathArray.includes(toolPathId)) {
            const newArray = [];
            this.selectedToolPathArray.forEach(
                (id) => {
                    if (id !== toolPathId) {
                        newArray.push(id);
                    }
                }
            );
            this.selectedToolPathArray = newArray;
        } else {
            this.selectedToolPathArray.push(toolPathId);
        }
        this.addSelectedToolpathColor();
        this._updated();
    }

    public selectOneToolPathId(toolPathId) {
        if (this.selectedToolPathArray.length > 1) {
            this.selectedToolPathArray = [toolPathId];
        } else {
            if (this.selectedToolPathArray.includes(toolPathId)) {
                this.selectedToolPathArray = [];
            } else {
                this.selectedToolPathArray = [toolPathId];
            }
        }
        this.addSelectedToolpathColor();
        this._updated();
    }

    public getToolPathTypes() {
        // return getToolPathType(this.modelGroup.getSelectedToolPathModels());
        return getToolPathType(this.modelGroup.getSelectedModelArray());
    }

    private _getToolPaths() {
        return this.toolPaths;
    }

    public getOperationIssues() {
        const objects = new Set<string>(this.modelGroup.models.map(model => model.modelID));
        return operationIssues(this.getToolPaths(), objects);
    }

    public snapshotPlan() {
        // Keep object identity for drawing undo. Never snapshot meshes, files,
        // task tokens or global machine/material settings as operation edits.
        const items = this.toolPaths.map(path => {
            const { name, check, visible, modelIDs, dependsOn, gcodeConfig, toolParams,
                colorFilter, useLegacyEngine } = path.getState();
            return {
                path,
                settings: { name, check, visible, modelIDs, dependsOn, gcodeConfig, toolParams, colorFilter, useLegacyEngine }
            };
        });
        return { items, selection: [...this.selectedToolPathArray] };
    }

    public restorePlan({ items, selection }: ReturnType<ToolPathGroup['snapshotPlan']>) {
        const paths = items.map(item => item.path);
        for (const path of this.toolPaths) {
            if (!paths.includes(path)) {
                path.invalidateCalculation();
                this.toolPathObjects.remove(path.object);
            }
        }
        this.toolPaths = paths;
        items.forEach(({ path, settings }) => {
            path.updateState(settings);
            if (!path.object.parent) {
                this.toolPathObjects.add(path.object);
            }
        });
        this.selectedToolPathArray = selection.filter(id => this._getToolPath(id));
        this.checkoutToolPathStatus();
        this.addSelectedToolpathColor(true);
        this._updated();
    }

    public duplicateOperation(id: string, name: string, options) {
        const original = this.getToolPath(id);
        if (!original) {
            return null;
        }
        const copy = this.saveToolPath({
            ...original, name, id: undefined, previewColor: null
        }, options, false);
        this.toolPaths.pop();
        this.toolPaths.splice(this.toolPaths.findIndex(item => item.id === id) + 1, 0, copy);
        this._updated();
        return copy;
    }

    public getToolPaths() {
        this.ensurePreviewColors();
        return this._getToolPaths().map(v => v.getState());
    }

    private _getToolPath(toolPathId) {
        return this.toolPaths.find(v => v.id === toolPathId);
    }

    public getToolPath(toolPathId) {
        const toolPath = this._getToolPath(toolPathId);
        return toolPath ? toolPath.getState() : null;
    }

    public createToolPath(options) {
        const { materials, origin, colorFilter } = options;
        const models = options.models || this.modelGroup.getSelectedModelArray();

        if (models.length === 0) {
            return null;
        }

        const types = getToolPathType(models);

        if (types.length > 1) {
            return null;
        }

        const type = types[0];

        const { gcodeConfig } = generateModelDefaultConfigs(this.headType, models[0].sourceType, models[0].mode, materials.isRotate);

        // Snapshot before _updated(). That dispatch re-renders, and the selection
        // read afterward can be a different model than the one just attached.
        const visibleModelIDs = models.map((model) => model.modelID);
        const baseName = models[0] instanceof ThreeModel ? models[0].uploadName : models[0].resource.originalFile.name;

        this._updated();
        const toolPathInfo = new ToolPath({
            name: createToolPathNameByType(this.count, type, this.headType),
            baseName,
            modelMode: models[0].mode,
            headType: this.headType,
            type,
            modelIDs: visibleModelIDs,
            modelGroup: this.modelGroup,
            gcodeConfig,
            colorFilter,
            materials,
            origin,
        }).getState();
        return toolPathInfo;
    }

    public fastCreateToolPath(options) {
        const models = this.modelGroup?.models;
        if (models.length === 0) {
            return null;
        }
        const modelObj = getModelsByToolPathType(models);
        const { materials, origin, toolParams } = options;
        Object.entries(modelObj).forEach(([type, modelsWithSameType]) => {
            const toolPathModelIDs = modelsWithSameType.map((model) => model.modelID);
            const { gcodeConfig } = generateModelDefaultConfigs(
                this.headType, modelsWithSameType[0].sourceType, modelsWithSameType[0].mode, materials.isRotate
            );
            this._updated();
            const toolPathInfo = new ToolPath({
                name: createToolPathNameByType(this.count, type, this.headType),
                baseName: modelsWithSameType[0] instanceof ThreeModel ? modelsWithSameType[0].uploadName : modelsWithSameType[0].resource.originalFile.name,
                headType: this.headType,
                type,
                modelIDs: toolPathModelIDs,
                modelGroup: this.modelGroup,
                gcodeConfig,
                toolParams,
                materials,
                origin,
            }).getState();
            this.saveToolPath(toolPathInfo, options);
        });
        return null;
    }

    public ensurePreviewColors() {
        if (this.headType !== 'cnc') {
            return;
        }
        const used = [];
        this.toolPaths.forEach((toolPath) => {
            if (!toolPath.previewColor) {
                toolPath.previewColor = unusedToolpathLineColor(used);
            }
            used.push(toolPath.previewColor);
            toolPath.applyPreviewColorToLines();
        });
    }

    public setPreviewColor(toolPathId: string, previewColor: ToolpathLineColor) {
        const toolPath = this._getToolPath(toolPathId);
        if (!toolPath || !Array.isArray(previewColor)) {
            return;
        }
        toolPath.previewColor = [previewColor[0], previewColor[1], previewColor[2]];
        toolPath.applyPreviewColorToLines();
        this._updated();
    }

    public saveToolPath(toolPathInfo, options, shouldCommitGenerate = true) {
        let toolPath = this._getToolPath(toolPathInfo.id);
        if (toolPath) {
            toolPath.updateState({ ...toolPathInfo, ...options });
            this.checkoutToolPathStatus();
        } else {
            const used: ToolpathLineColor[] = [];
            this.toolPaths.forEach((item) => {
                if (item.previewColor) {
                    used.push(item.previewColor);
                }
            });
            const previewColor = toolPathInfo.previewColor
                || (this.headType === 'cnc' ? unusedToolpathLineColor(used) : null);
            toolPath = new ToolPath({
                ...toolPathInfo,
                ...options,
                previewColor,
                modelGroup: this.modelGroup
            });
            this.toolPaths.push(toolPath);
            this.revisions.set(toolPath.id, toolPath.lastConfigJson);
            this.toolPathObjects.add(toolPath.object);
            this.selectToolPathById(toolPath.id);
        }
        if (shouldCommitGenerate) {
            toolPath.getGenerateToolPathTask();
        }
        return toolPath;
    }

    public addSelectedToolpathColor(withoutSelection = false) {
        // 2D SVGCanvas
        const { modelGroup } = this;
        modelGroup.models.forEach((model) => {
            model.updateIsToolPathSelect(false);
        });
        this.selectedToolPathArray.forEach((id) => {
            const selectedToolpath = this._getToolPath(id);
            if (selectedToolpath && selectedToolpath.visibleModelIDs) {
                for (const modelId of selectedToolpath?.visibleModelIDs) {
                    const model = modelGroup.getModel(modelId);
                    model && model.updateIsToolPathSelect(true);
                }
            }
        });

        // 3D SMCanvas
        this.toolPathObjects.children.forEach((item) => {
            item.children.forEach((meshObj) => {
                meshObj.material.uniforms.u_selected.value = false;
            });
        });
        this.selectedToolPathArray.forEach((id) => {
            const selectedToolpath = this._getToolPath(id);
            this.toolPathObjects.children.forEach((item) => {
                if (selectedToolpath && selectedToolpath.object.uuid === item.uuid) {
                    item.children.forEach((meshObj) => {
                        meshObj.material.uniforms.u_selected.value = true;
                    });
                }
            });
        });
        // The cloned object must be used to force updating the scene
        // The mesh object last add will show first in SMCanvas
        if (!withoutSelection) {
            this.selectedToolPathArray.forEach((id) => {
                const selectedToolpath = this._getToolPath(id);
                this.toolPathObjects.remove(selectedToolpath.object);
                selectedToolpath.object = selectedToolpath.object.clone();
                this.toolPathObjects.add(selectedToolpath.object);
            });
        }
    }

    public toolPathToUp(toolPathId) {
        let index = -1;
        for (let i = 0; i < this.toolPaths.length; i++) {
            if (toolPathId === this.toolPaths[i].id) {
                index = i;
                break;
            }
        }
        if (index <= 0) {
            return;
        }
        const toolPath = this.toolPaths[index];
        this.toolPaths[index] = this.toolPaths[index - 1];
        this.toolPaths[index - 1] = toolPath;

        this._updated();
    }

    public toolPathToDown(toolPathId) {
        let index = -1;
        for (let i = 0; i < this.toolPaths.length; i++) {
            if (toolPathId === this.toolPaths[i].id) {
                index = i;
                break;
            }
        }
        if (index === -1 || index === this.toolPaths.length - 1) {
            return;
        }
        const toolPath = this.toolPaths[index];
        this.toolPaths[index] = this.toolPaths[index + 1];
        this.toolPaths[index + 1] = toolPath;

        this._updated();
    }

    public toolPathToTop(toolPathId) {
        let index = -1;
        for (let i = 0; i < this.toolPaths.length; i++) {
            if (toolPathId === this.toolPaths[i].id) {
                index = i;
                break;
            }
        }
        if (index <= 0) {
            return;
        }
        const toolPath = this.toolPaths.splice(index, 1)[0];
        this.toolPaths.unshift(toolPath);

        this._updated();
    }

    public toolPathToBottom(toolPathId) {
        let index = -1;
        for (let i = 0; i < this.toolPaths.length; i++) {
            if (toolPathId === this.toolPaths[i].id) {
                index = i;
                break;
            }
        }
        if (index === -1 || index === this.toolPaths.length - 1) {
            return;
        }
        const toolPath = this.toolPaths.splice(index, 1)[0];
        this.toolPaths.push(toolPath);

        this._updated();
    }

    public deleteToolPath(toolPathId) {
        const toolPath = this._getToolPath(toolPathId);

        if (toolPath) {
            toolPath.invalidateCalculation();
            this.toolPaths = this.toolPaths.filter(v => v.id !== toolPathId);
            this.toolPathObjects.remove(toolPath.object);
        }

        this.selectToolPathById(null);

        this._updated();
    }

    public deleteAllToolPaths() {
        this.revisions.clear();
        const toolPaths = this._getToolPaths();
        toolPaths.forEach((item) => {
            if (item) {
                this.toolPathObjects.remove(item.object);
            }
        });
        this.toolPaths = [];
        this.selectToolPathById(null);

        this._updated();
    }

    /**
     * get Bounding Box
     */
    public getBoundingBox() {
        const toolPaths = this.toolPaths.filter(toolpath => toolpath.visible && toolpath.hasVisibleModels());

        // compute bounding box of all visible tool paths
        const bbox = new Box3();
        for (const toolPath of toolPaths) {
            bbox.expandByObject(toolPath.object);
        }

        return bbox;
    }

    /**
     * Reference Box is the box tool paths resides in.
     *
     * Tool path use reference box & origin settings to calculate origin point.
     */
    public computeReferenceBox(): void {
        const toolPaths = this.toolPaths.filter(toolpath => toolpath.visible && toolpath.hasVisibleModels());

        // compute bounding box of all visible tool paths
        const bbox = new Box2();
        for (const toolPath of toolPaths) {
            const bbox2 = toolPath.getBoundingBox();

            bbox.expandByPoint(bbox2.min);
            bbox.expandByPoint(bbox2.max);
        }

        // set bbox as reference box of each tool path
        for (const toolPath of toolPaths) {
            toolPath.setReferenceBox(bbox);
        }
    }

    public getGenerateToolPathTask(toolPathId: string) {
        this.ensurePreviewColors();
        let task = null;
        const toolPath = this._getToolPath(toolPathId);
        if (toolPath) {
            task = toolPath.getGenerateToolPathTask();
        }
        this._updated();
        return task;
    }

    public async commitToolPathPromise(toolPathId) {
        return new Promise((resolve) => {
            let res = null;
            const toolPath = this._getToolPath(toolPathId);
            if (toolPath) {
                res = toolPath.getGenerateToolPathTask();
            }
            this._updated();
            resolve(res);
        });
    }

    public updateToolPath(toolPathId, newState, options) {
        const toolPath = this._getToolPath(toolPathId);
        if (toolPath) {
            toolPath.updateState({ ...newState, ...options });
            this.checkoutToolPathStatus();
        }

        this._updated();
        return toolPath;
    }

    /**
     * CNC tool-change Z offset only. Does not mark the path warning: the cut
     * geometry is unchanged and G-code can be regenerated from existing files.
     */
    public updateToolChangeZOffset(toolPathId, toolChangeZOffset) {
        const toolPath = this._getToolPath(toolPathId);
        if (!toolPath) {
            return null;
        }
        toolPath.toolParams = {
            ...toolPath.toolParams,
            toolChangeZOffset,
        };
        this._updated();
        return toolPath;
    }

    public getThumbnailObject() {
        const toolPaths = this._getCheckAndSuccessToolPaths();

        const object = new THREE.Group();

        if (!toolPaths) {
            return object;
        }

        for (const toolPath of toolPaths) {
            object.add(toolPath.object.clone());
        }

        return object;
    }

    public updateThumbnail(thumbnail) {
        this.thumbnail = thumbnail;
    }

    public updateMaterials(materials) {
        for (const toolPath of this.toolPaths) {
            toolPath.updateState({ materials });
        }

        if (this.headType === HEAD_LASER) {
            this.updateLaserMaterialsBackground(materials);
        }
    }

    public setOrigin(origin: Origin): void {
        this.origin = origin;

        for (const toolPath of this.toolPaths) {
            toolPath.setOrigin(origin);
        }
    }

    public updateLaserMaterialsBackground(materials) {
        this.materialsObject && this.simulationObjects.remove(this.materialsObject);
        this.materialsObject = null;
        if (materials.isRotate) {
            const geometry = new THREE.CylinderGeometry(materials.diameter / 2 - 0.1, materials.diameter / 2 - 0.1, materials.length, 32);
            const texture = new THREE.TextureLoader().load(`${DEFAULT_LUBAN_HOST}/resources/images/wood.png`);
            const material = new THREE.MeshPhongMaterial(
                {
                    color: '#ffffff',
                    shininess: 0,
                    map: texture,
                    transparent: true,
                    opacity: 0.9,
                    blending: THREE.MultiplyBlending,
                    depthTest: false
                }
            );
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.y = materials.length / 2;

            this.materialsObject = mesh;
            this.simulationObjects.add(this.materialsObject);
        }
    }

    public _getCheckAndSuccessToolPaths() {
        this.checkoutToolPathStatus();
        if (this.getOperationIssues().some(issue => issue.blocking)) {
            return null;
        }
        const toolPaths = this.toolPaths.filter(v => v.visible === true && v.hasVisibleModels());
        if (!toolPaths.length || toolPaths.some(path => path.status !== SUCCESS || path.pendingTaskId
            || path.visibleModelIDs.some(id => !path.modelMap.get(id)?.toolPathFile))) {
            return null;
        }
        return toolPaths;
    }

    public canGenerateGcode() {
        const toolPaths = this._getCheckAndSuccessToolPaths();
        return toolPaths !== null;
    }

    public getCommitGenerateGcodeInfos() {
        const toolPaths = this._getCheckAndSuccessToolPaths();
        if (!toolPaths) {
            return null;
        }
        return toolPaths.map(v => v.getState());
    }

    public getCommitGenerateViewPathInfos(options) {
        const { materials } = options;

        const infos = [];
        if (this.getOperationIssues().some(issue => issue.blocking)) {
            return infos;
        }
        for (const toolPath of this.toolPaths) {
            if (toolPath.visible) {
                const taskInfos = toolPath.getSelectModelsAndToolPathInfo();

                for (const taskInfo of taskInfos) {
                    taskInfo.materials = materials;

                    infos.push(taskInfo);
                }
            }
        }

        return infos;
    }

    public async onGenerateViewPath(viewPathFile, size) {
        const toolPathFilePath = `${DATA_PREFIX}/${viewPathFile}`;
        return new Promise((resolve, reject) => {
            new THREE.FileLoader().load(
                toolPathFilePath,
                async (data) => {
                    this.clearMeshPreview();

                    const viewPathData = JSON.parse(data);
                    this.meshPreviewObject = await new ViewPathRenderer().render(viewPathData, size);

                    this.simulationObjects.add(this.meshPreviewObject);
                    this.simulationObjects.visible = true;
                    // Hidden while a solid sim occupies the Simulation toggle
                    this.meshPreviewObject.visible = !this.solidSimObject;

                    resolve();
                },
                null,
                (err) => {
                    reject(err);
                }
            );
        });
    }

    /**
     * Collect visible toolpath files with per-path toolParams for solid sim.
     * Multi-tool jobs stamp each path's bit into one shared stock in list order.
     */
    public getCommitGenerateSolidSimulationInfos() {
        const toolPaths = this._getCheckAndSuccessToolPaths();
        if (!toolPaths || toolPaths.length === 0) {
            return null;
        }

        const toolPathFiles = [];
        for (const toolPath of toolPaths) {
            if (!toolPath.visible) {
                continue;
            }
            const toolParams = toolPath.toolParams ? { ...toolPath.toolParams } : {};
            for (const modelID of toolPath.visibleModelIDs) {
                const entry = toolPath.modelMap.get(modelID);
                if (entry && entry.toolPathFile) {
                    toolPathFiles.push({
                        filename: entry.toolPathFile,
                        toolParams,
                    });
                }
            }
        }

        if (toolPathFiles.length === 0) {
            return null;
        }

        return {
            toolPathFiles,
        };
    }

    public async onGenerateSolidSim(solidSimFile) {
        const filePath = `${DATA_PREFIX}/${solidSimFile}`;
        return new Promise((resolve, reject) => {
            new THREE.FileLoader().load(
                filePath,
                async (data) => {
                    this.clearSolidSimulation();

                    const solidSimData = JSON.parse(data);
                    this.solidSimObject = await new SolidSimRenderer().render(solidSimData);

                    this.simulationObjects.add(this.solidSimObject);
                    this.simulationObjects.visible = true;
                    this.solidSimObject.visible = true;
                    if (this.meshPreviewObject) {
                        this.meshPreviewObject.visible = false;
                    }

                    resolve();
                },
                null,
                (err) => {
                    reject(err);
                }
            );
        });
    }

    public getPendingToolPath(token: string) {
        if (!token) {
            return null;
        }
        this.checkoutToolPathStatus();
        return this.toolPaths.find(path => path.visible && path.pendingTaskId === token);
    }

    public checkoutToolPathStatus() {
        const revisions = new Map<string, string>();
        const downstream = new Map<string, ToolPath[]>();
        const changed = new Set<string>();
        for (const path of this.toolPaths) {
            path.checkoutToolPathStatus();
            revisions.set(path.id, path.lastConfigJson);
            if (this.revisions.get(path.id) !== path.lastConfigJson) {
                changed.add(path.id);
            }
            path.dependsOn.forEach(id => {
                if (!downstream.has(id)) {
                    downstream.set(id, []);
                }
                downstream.get(id).push(path);
            });
        }
        this.revisions.forEach((value, id) => {
            if (!revisions.has(id)) {
                changed.add(id);
            }
        });
        this.revisions = revisions;
        // Set iteration visits added IDs once, including in an invalid cycle.
        for (const id of changed) {
            for (const path of downstream.get(id) || []) {
                if (!changed.has(path.id)) {
                    path.invalidateCalculation();
                    changed.add(path.id);
                }
            }
        }
    }

    public checkHasVisibleToolPaths() {
        const toolPaths = this.getToolPaths();
        if (toolPaths.length === 0) {
            return false;
        }
        return toolPaths.every(
            (toolPath) => {
                if (toolPath.visible) {
                    return true;
                }
                return false;
            }
        );
    }

    public checkHasToolPathsWithFile() {
        const toolPaths = this.getToolPaths().filter(path => path.visible && path.visibleModelIDs.length);
        if (toolPaths.length) {
            return toolPaths.every(
                (toolPath) => {
                    return toolPath.toolPathFiles.every(d => d);
                }
            );
        } else {
            return false;
        }
    }
}

export default ToolPathGroup;
