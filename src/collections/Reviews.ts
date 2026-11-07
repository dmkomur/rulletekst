import type { CollectionConfig } from "payload";

export const Reviews: CollectionConfig = {
    slug: "reviews",
    admin: {
        useAsTitle: "title",
    },
    access: {
        read: () => true,
    },
    fields: [
        {
            name: "title",
            type: "text",
            required: true,
            label: "Review Title",
        },
        {
            name: "slug",
            type: "text",
            required: true,
            unique: true,
            label: "URL Slug",
        },
        {
            name: "author",
            type: "relationship",
            relationTo: "users",
            required: true,
            label: "Author",
        },
        {
            name: "featuredImage",
            type: "upload",
            relationTo: "media",
            label: "Featured Cover Image",
        },
        {
            name: "content",
            type: "richText",
            label: "Review Content",
        },
        {
            name: "movieDetails",
            type: "group",
            label: "Movie Factbox Details",
            fields: [
                {
                    name: "movieTitle",
                    type: "text",
                    label: "Movie Title",
                },
                {
                    name: "director",
                    type: "text",
                    label: "Director",
                },
                {
                    name: "releaseYear",
                    type: "number",
                    label: "Release Year",
                },
                {
                    name: "rating",
                    type: "number",
                    min: 1,
                    max: 6,
                    label: "Rating (1-6)",
                },
            ],
        },
    ],
};
