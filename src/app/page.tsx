import type { Metadata } from 'next';
import { site } from '@/lib/config/site';
import { BootManager } from '@/os/boot/BootManager';
import { MonitorFrame } from '@/os/shell/MonitorFrame';
import { Shell } from '@/os/shell/Shell';

// Deep links such as /?app=recruiter are the same page, so they share one URL.
export const metadata: Metadata = { alternates: { canonical: site.url } };

/**
 * S-OS.
 *
 * The MonitorFrame wraps everything, boot sequence included — the metaphor is
 * weaker if the machine only appears to be on a screen after you have logged
 * into it. The BootManager owns the session lifecycle and mounts the shell
 * once the visitor has entered, through boot and the welcome screen or straight past both
 * via a deep link. Shell then picks the desktop or the mobile presentation.
 */
export default function SosPage() {
  return (
    <MonitorFrame>
      <BootManager>
        <Shell />
      </BootManager>
    </MonitorFrame>
  );
}
