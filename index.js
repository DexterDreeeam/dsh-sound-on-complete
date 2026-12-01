/** Host half of the dsh-sound-on-complete bundle. Declares the settings so the settings
 * service serves them to the browser; the Client module owns detection, playback,
 * and the sound/volume controls. */
import z from '@deepseek-ai/schemastery'

export const Config = z.object({
  volume: z.number().min(0).max(1).default(0.6).volatile(),
  sound: z.union(['chime', 'ding', 'double-ding', 'ascending', 'notification']).default('chime').volatile(),
})

export function apply() {}
