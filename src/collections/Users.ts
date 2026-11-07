import type { CollectionConfig } from "payload";

export const Users: CollectionConfig = {
    slug: "users",
    admin: {
        useAsTitle: "name",
    },
    auth: true,
    access: {
        read: () => true,
    },
    fields: [
        {
            name: "name",
            type: "text",
            required: true,
            label: "Full Name",
        },
        {
            name: "role",
            type: "select",
            defaultValue: "author",
            options: [
                { label: "Admin", value: "admin" },
                { label: "Author", value: "author" },
            ],
            required: true,
            saveToJWT: true,
            label: "Role",
        },
        {
            name: "avatar",
            type: "upload",
            relationTo: "media",
            label: "Profile Avatar",
        },
    ],
};
