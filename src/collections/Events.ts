import type { CollectionConfig } from "payload";

export const Events: CollectionConfig = {
    slug: "events",
    admin: {
        useAsTitle: "title",
        defaultColumns: ["title", "eventDate", "location"],
    },
    access: {
        read: () => true,
    },
    fields: [
        {
            name: "title",
            type: "text",
            required: true,
            label: "Event Title (e.g. Visning: Pulp Fiction)",
        },
        {
            name: "slug",
            type: "text",
            required: true,
            unique: true,
            label: "URL Slug",
        },
        {
            name: "eventDate",
            type: "date",
            required: true,
            label: "Date and Time",
            admin: {
                date: {
                    pickerAppearance: "dayAndTime",
                },
            },
        },
        {
            name: "location",
            type: "text",
            required: true,
            label: "Location (e.g. Aud 1, Realfagbygget)",
        },
        {
            name: "description",
            type: "textarea",
            label: "Short Description / Synopsis",
        },
        {
            name: "poster",
            type: "upload",
            relationTo: "media",
            label: "Event Poster",
        },
    ],
};
