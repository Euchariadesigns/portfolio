import EjaraFlow from "./EjaraFlows";
import type { EjaraFlowId } from "./EjaraFlows";
import GroupFlow from "./GroupFlow";
import type { GroupFlowId } from "./GroupFlow";

/* Her screens from the case studies other than Margin, playing: picks the
   recording by its id (gs-: Group Savings; gl-, box-, bond-: the others). */

export type ScreenFlowId = GroupFlowId | EjaraFlowId;

export default function ScreenFlow({ flow, label, hero = false }: { flow: ScreenFlowId; label: string; hero?: boolean }) {
  return flow.startsWith("gs-") ? <GroupFlow flow={flow as GroupFlowId} label={label} /> : <EjaraFlow flow={flow as EjaraFlowId} label={label} hero={hero} />;
}
