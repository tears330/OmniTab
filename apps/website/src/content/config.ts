import { defineCollection, z } from 'astro:content'

const changelog = defineCollection({
  type: 'content',
  schema: z.object({
    version: z.string(),
    date: z.date(),
    title: z.string(),
  }),
})

export const collections = {
  changelog,
}
