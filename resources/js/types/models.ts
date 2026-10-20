export type Option = { value: string; label: string };

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; active: boolean }[];
};

export type PropertyImage = {
    id: number;
    url: string;
    alt_text: string | null;
    position?: number;
    is_cover: boolean;
};

export type PropertyOptions = {
    operation_types: Option[];
    property_types: Option[];
    currencies: Option[];
    commercial_statuses: Option[];
    publication_statuses: Option[];
};

export type AmenityOption = { id: number; name: string };
export type OwnerOption = { id: number; name: string };

/** Propiedad completa tal como la entrega el panel administrativo. */
export type AdminProperty = {
    id: number;
    code: string;
    title: string;
    slug: string;
    short_description: string | null;
    description: string | null;
    operation_type: string;
    operation_label: string;
    property_type: string;
    property_label: string;
    currency: string;
    currency_symbol: string;
    price: string;
    country: string;
    region: string | null;
    province: string | null;
    district: string;
    address: string | null;
    reference: string | null;
    latitude: string | null;
    longitude: string | null;
    show_exact_address: boolean;
    total_area: string | null;
    built_area: string | null;
    bedrooms: number | null;
    bathrooms: number | null;
    parking_spaces: number | null;
    floors: number | null;
    floor_number: number | null;
    age_years: number | null;
    has_elevator: boolean;
    is_furnished: boolean;
    pets_allowed: boolean;
    commercial_status: string;
    commercial_label: string;
    publication_status: string;
    publication_label: string;
    published_at: string | null;
    created_at: string;
    cover_url?: string | null;
    images?: PropertyImage[];
    amenity_ids?: number[];
    owner_id: number | null;
    owner_name?: string | null;
    inquiries_count?: number;
    images_count?: number;
};

/** Propiedad tal como se muestra en el portal público. */
export type PublicProperty = {
    id: number;
    code: string;
    title: string;
    slug: string;
    short_description: string | null;
    description: string | null;
    operation_type: string;
    operation_label: string;
    property_type: string;
    property_label: string;
    currency: string;
    currency_symbol: string;
    price: string;
    country: string;
    region: string | null;
    province: string | null;
    district: string;
    address: string | null;
    reference: string | null;
    latitude: string | null;
    longitude: string | null;
    total_area: string | null;
    built_area: string | null;
    bedrooms: number | null;
    bathrooms: number | null;
    parking_spaces: number | null;
    floors: number | null;
    floor_number: number | null;
    age_years: number | null;
    has_elevator: boolean;
    is_furnished: boolean;
    pets_allowed: boolean;
    commercial_status: string;
    commercial_label: string;
    cover_url?: string | null;
    images?: PropertyImage[];
    amenities?: { id: number; name: string; icon: string | null }[];
};

export type InquiryRow = {
    id: number;
    number: string;
    name: string;
    phone: string;
    email: string;
    status: string;
    status_label: string;
    created_at: string;
    property_title: string;
    property_code: string;
    assignee: string | null;
};

export type InquiryNote = {
    id: number;
    note: string;
    author: string;
    created_at: string;
};

export type InquiryDetail = InquiryRow & {
    message: string;
    source_url: string | null;
    ip_address: string | null;
    assigned_to: number | null;
    property: {
        id: number;
        code: string;
        title: string;
        slug: string;
        cover_url: string | null;
        is_deleted: boolean;
        bedrooms: number | null;
        area: string | null;
        price: string;
        currency_symbol: string;
        operation_type: string;
        commercial_status: string;
        commercial_label: string;
    };
    notes: InquiryNote[];
    contact: {
        id: number;
        name: string;
        type: string;
        type_label: string;
        is_deleted: boolean;
    } | null;
};

export type StaffUser = {
    id: number;
    name: string;
    email: string;
    role: string;
    role_label: string;
    is_active: boolean;
    created_at: string;
};

export type ContactRow = {
    id: number;
    type: string;
    type_label: string;
    status: string;
    status_label: string;
    name: string;
    company_name: string | null;
    email: string | null;
    phone: string | null;
    specialty: string | null;
    assignee: string | null;
    created_at: string;
};

export type ContactDetail = ContactRow & {
    document_type: string | null;
    document_number: string | null;
    secondary_phone: string | null;
    address: string | null;
    district: string | null;
    source: string | null;
    notes: string | null;
    assigned_to: number | null;
};

export type ContactOptions = {
    types: Option[];
    statuses: Option[];
    document_types: Option[];
};

export type OwnedProperty = {
    id: number;
    code: string;
    title: string;
    operation_label: string;
    price: string;
    currency_symbol: string;
    commercial_status: string;
    commercial_label: string;
    publication_status: string;
    publication_label: string;
};
