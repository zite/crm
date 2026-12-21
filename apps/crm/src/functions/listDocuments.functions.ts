import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { readActor } from '@project/shared/server/actor';
import { iso, numOrNull, ref, str } from '@project/shared/server/sql';
import { ENTITY_COLUMN } from '@project/shared/constants';
import { parseInput } from '../server/input';
import { documentRowSchema, entityRef } from '../server/schemas';

export const listDocuments = signedInFn({
  method: 'GET',
  description: 'Files attached to a record',
})
  .validator(entityRef)
  .handler(async ({ data: input, context }) => {
    const { type, id } = parseInput(entityRef, input);
    await readActor(context);
    const { rows } = await zite.sql({ query: `SELECT * FROM "Documents" WHERE "${ENTITY_COLUMN[type]}" = $1 ORDER BY created_at DESC LIMIT 200`, params: [id] });
    return {
      documents: rows.map(r => ({
        id: String(r.id),
        name: str(r.name) ?? '',
        url: str(r.url) ?? '',
        size: numOrNull(r.size),
        contentType: str(r.contentType) || null,
        uploadedById: ref(r.uploadedById),
        createdAt: iso(r.created_at),
        companyId: ref(r.companyId),
        contactId: ref(r.contactId),
        dealId: ref(r.dealId),
        leadId: ref(r.leadId),
      })),
    };
  });
