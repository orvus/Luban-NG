export const ACTION_UPDATE_STATE = 'EDITOR_ACTION_UPDATE_STATE';

// Opening a file and recovering the last environment both build a partial
// scene while waiting for STL imports. Only the outer thunk owns the lock.
export const withProjectOpening = (work, outer = true) => async (dispatch, getState) => {
    if (!outer) {
        return work(dispatch, getState);
    }
    if (getState().project.general.opening) {
        return false;
    }
    const setOpening = (opening: boolean) => dispatch({
        type: ACTION_UPDATE_STATE,
        headType: 'general',
        state: { opening }
    });
    setOpening(true);
    try {
        return await work(dispatch, getState);
    } finally {
        setOpening(false);
    }
};
