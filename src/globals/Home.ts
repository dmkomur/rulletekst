import type { GlobalConfig } from 'payload'
import {
  ArticlesGridBlock,
  defaultHomeBlocks,
  EventBannerBlock,
  ReviewsGridBlock,
} from '../blocks/homeBlocks'

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Forside (Hjem layout)',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'hero',
      type: 'group',
      label: 'Toppseksjon',
      fields: [
        {
          name: 'eyebrow',
          type: 'text',
          label: 'Overtittel',
          defaultValue: 'Studentdrevet filmkritikk',
        },
        {
          name: 'title',
          type: 'text',
          label: 'Hovedoverskrift',
          required: true,
          defaultValue: 'Blikk for film. Rom for samtale.',
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Beskrivelse',
          defaultValue:
            'Vi utforsker filmene lag for lag — fra sterke fortellinger og dristige valg til detaljene som blir med oss ut av salen.',
        },
      ],
    },
    {
      name: 'layout',
      type: 'blocks',
      defaultValue: defaultHomeBlocks,
      labels: {
        singular: 'Innholdsblokk',
        plural: 'Innholdsblokker',
      },
      blocks: [EventBannerBlock, ReviewsGridBlock, ArticlesGridBlock],
    },
  ],
}
