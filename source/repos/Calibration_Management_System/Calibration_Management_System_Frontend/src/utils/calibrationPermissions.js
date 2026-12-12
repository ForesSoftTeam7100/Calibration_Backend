export const getCalibrationPermissions = () => {
    try {
        return JSON.parse(
            sessionStorage.getItem("calibrationPermissions") || "{}"
        );
    } catch {
        return {};
    }
};

export const hasCalibrationPermission = (permissionKey) => {
    const user = JSON.parse(
        sessionStorage.getItem("calibrationUser") || "{}"
    );

    if (user.isSuperAdmin === true) {
        return true;
    }

    const permissions = getCalibrationPermissions();

    return permissions[permissionKey] === true;
};