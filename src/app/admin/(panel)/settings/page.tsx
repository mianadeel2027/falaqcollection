import { getSettings, onlineGatewayConfigured, siteUrl } from "@/lib/settings";
import SettingsForm from "@/components/admin/SettingsForm";
import { PageHeader } from "@/components/admin/ui";

export default async function SettingsAdmin() {
  const settings = await getSettings();
  const s = Object.fromEntries(Object.entries(settings).filter(([k]) => k !== "updatedAt")) as Omit<typeof settings, "updatedAt">;
  return (
    <>
      <PageHeader title="Settings" description="Store details, WhatsApp, delivery, payments, website content and analytics." />
      <SettingsForm s={s} gatewayConfigured={onlineGatewayConfigured()} siteUrl={siteUrl()} />
    </>
  );
}
