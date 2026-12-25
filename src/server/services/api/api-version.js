// Retain the legacy HTTP route for older clients without consulting any
// upstream release feed. The editor has no software-update provider.
export const getLatestVersion = (req, res) => {
    res.status(410).send({ code: 'NG_UPDATES_DISABLED' });
};
