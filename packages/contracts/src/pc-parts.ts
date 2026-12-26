// PC part benchmark schemas. Decisions: ADR-0007 (Notebookcheck OpenCL source)
// and ADR-0008 (data ownership for PC parts).

import {z} from 'zod';

import {
  findDuplicates,
  httpsUrlSchema,
  isoDateSchema,
  nonEmptyStringSchema,
  positiveIntSchema,
  schemaVersionSchema,
  slugSchema,
} from './common.js';

/** An https page on www.notebookcheck.net. */
export const notebookcheckUrlSchema = httpsUrlSchema.refine(
  url => url.startsWith('https://www.notebookcheck.net/'),
  {message: 'url must be a www.notebookcheck.net page'},
);

/** One CPU or GPU to look up, as listed in data/pc-parts-wanted.yaml. */
export const pcPartWantedSchema = z.strictObject({
  id: slugSchema,
  url: notebookcheckUrlSchema,
});
export type PcPartWanted = z.infer<typeof pcPartWantedSchema>;

/** The list of CPUs and GPUs the maintainer wants scores for. */
export const pcPartsWantedSchema = z
  .strictObject({
    schemaVersion: schemaVersionSchema,
    cpus: z.array(pcPartWantedSchema),
    gpus: z.array(pcPartWantedSchema),
  })
  .superRefine((file, context) => {
    for (const id of findDuplicates(file.cpus.map(cpu => cpu.id))) {
      context.addIssue({
        code: 'custom',
        path: ['cpus'],
        message: `duplicate cpu id "${id}"`,
      });
    }
    for (const id of findDuplicates(file.gpus.map(gpu => gpu.id))) {
      context.addIssue({
        code: 'custom',
        path: ['gpus'],
        message: `duplicate gpu id "${id}"`,
      });
    }
  });
export type PcPartsWanted = z.infer<typeof pcPartsWantedSchema>;

/** A CPU's Geekbench scores, copied from its Notebookcheck page. */
export const pcCpuSchema = z.strictObject({
  id: slugSchema,
  name: nonEmptyStringSchema,
  /** Geekbench single-core score, or null when not yet read. */
  singleCore: positiveIntSchema.nullable(),
  /** Geekbench multi-core score, or null when not yet read. */
  multiCore: positiveIntSchema.nullable(),
  /** The benchmark the scores come from, as the page names it. */
  benchmark: z.string().nullable(),
  sourceUrl: notebookcheckUrlSchema,
  retrievedDate: isoDateSchema,
  note: z.string().nullable(),
});
export type PcCpu = z.infer<typeof pcCpuSchema>;

/** A GPU's Geekbench OpenCL score, copied from its Notebookcheck page. */
export const pcGpuSchema = z.strictObject({
  id: slugSchema,
  name: nonEmptyStringSchema,
  /** Geekbench OpenCL score, or null when not yet read. */
  openCl: positiveIntSchema.nullable(),
  /** The benchmark the score comes from, as the page names it. */
  benchmark: z.string().nullable(),
  sourceUrl: notebookcheckUrlSchema,
  retrievedDate: isoDateSchema,
  note: z.string().nullable(),
});
export type PcGpu = z.infer<typeof pcGpuSchema>;

/** The stored table of PC CPU and GPU scores. Ids are unique per list. */
export const pcPartsFileSchema = z
  .strictObject({
    schemaVersion: schemaVersionSchema,
    geekbenchVersion: nonEmptyStringSchema,
    retrievedDate: isoDateSchema,
    cpus: z.array(pcCpuSchema),
    gpus: z.array(pcGpuSchema),
  })
  .superRefine((file, context) => {
    for (const id of findDuplicates(file.cpus.map(cpu => cpu.id))) {
      context.addIssue({
        code: 'custom',
        path: ['cpus'],
        message: `duplicate cpu id "${id}"`,
      });
    }
    for (const id of findDuplicates(file.gpus.map(gpu => gpu.id))) {
      context.addIssue({
        code: 'custom',
        path: ['gpus'],
        message: `duplicate gpu id "${id}"`,
      });
    }
  });
export type PcPartsFile = z.infer<typeof pcPartsFileSchema>;
