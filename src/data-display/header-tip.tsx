import { type ReactNode, isValidElement } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../primitives/tooltip";

const PLAIN_HEADER =
    "cursor-default rounded-sm font-medium focus-visible:outline-2 focus-visible:outline-ring";

function HeaderTip({ description, children }: { description: ReactNode; children: ReactNode }) {
    if (!description) {
        return children;
    }
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                {isValidElement(children) ? (
                    children
                ) : (
                    <button type="button" className={PLAIN_HEADER}>
                        {children}
                    </button>
                )}
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-xs whitespace-normal font-normal">
                {description}
            </TooltipContent>
        </Tooltip>
    );
}

export { HeaderTip };
