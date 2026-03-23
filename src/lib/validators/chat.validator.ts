import { z } from "zod";

const encryptedMessageEnvelopeSchema = z.object({
  version: z.literal(1),
  algorithm: z.string().min(1).max(64),
  senderDeviceId: z.string().min(1).max(128),
  ciphertext: z.string().min(1),
  nonce: z.string().min(1),
  wrappedKeys: z
    .array(
      z.object({
        recipientUserId: z.uuid(),
        encryptedMessageKey: z.string().min(1),
      }),
    )
    .min(1),
  createdAtClient: z.iso.datetime(),
});

export const createChatSchema = z
  .object({
    studentId: z.uuid().optional(),
    universityId: z.uuid().optional(),
    encryptedMessage: encryptedMessageEnvelopeSchema,
  })
  .refine(
    (data) =>
      (data.studentId && !data.universityId) ||
      (!data.studentId && data.universityId),
    {
      message: "Provide exactly one of studentId or universityId",
      path: ["studentId"],
    },
  );

export const sendChatMessageSchema = z.object({
  encryptedMessage: encryptedMessageEnvelopeSchema,
});

export const chatMessagesQuerySchema = z.object({
  take: z.coerce.number().int().min(1).max(100).optional(),
  after: z.iso.datetime().optional(),
});

export type EncryptedMessageEnvelopeDto = z.infer<
  typeof encryptedMessageEnvelopeSchema
>;
export type CreateChatDto = z.infer<typeof createChatSchema>;
export type SendChatMessageDto = z.infer<typeof sendChatMessageSchema>;
export type ChatMessagesQueryDto = z.infer<typeof chatMessagesQuerySchema>;
