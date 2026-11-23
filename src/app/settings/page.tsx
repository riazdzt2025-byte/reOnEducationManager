import { getData } from "@/lib/store";
import SettingsClient from "@/components/settings/SettingsClient";
export const dynamic="force-dynamic";
export default function SettingsPage(){return <SettingsClient settings={getData().settings}/>;}
