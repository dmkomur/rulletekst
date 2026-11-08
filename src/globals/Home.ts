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
          defaultValue: 'Studentfilmklubben Rulletekst',
        },
        {
          name: 'title',
          type: 'text',
          label: 'Hovedoverskrift',
          required: true,
          defaultValue: 'Filmen er slutt. Samtalen begynner.',
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Beskrivelse',
          defaultValue:
            'Velkommen til studentfilmklubben Rulletekst. Utforsk våre anmeldelser, fordyp deg i artikler og meld deg på neste filmkveld.',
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
