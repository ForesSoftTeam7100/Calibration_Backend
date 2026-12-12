import { Plus } from "lucide-react";
import Button from "./Button";
import Select from "./Select";

const PlantPageHeader = ({
    plantCode,
    onPlantChange,
    plantOptions = [],
    plantsLoading = false,
    actionLabel,
    onAction,
    actionDisabled = false
}) => {
    return (
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

            {/* Always show Plant dropdown first */}
            <div className="w-full sm:w-44">
                <Select
                    label="Select Plant"
                    name="plantCode"
                    value={plantCode || ""}
                    onChange={onPlantChange}
                    options={plantOptions}
                    placeholder={plantsLoading ? "Loading plants..." : "Select Plant"}
                    disabled={plantsLoading}
                    required
                />
            </div>

            {/* Show action only after selecting plant */}
            {plantCode && actionLabel && onAction && (
                <div>
                    <Button
                        onClick={onAction}
                        disabled={actionDisabled}
                    >
                        <Plus size={18} />
                        {actionLabel}
                    </Button>
                </div>
            )}

        </div>
    );
};

export default PlantPageHeader;