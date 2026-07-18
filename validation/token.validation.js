import { z } from 'zod'

// in evey token i want to store Id of User
export const userTokenSchema = z.object({
    id: z.string(),
});