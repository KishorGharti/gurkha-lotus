// Single source of truth for the image upload limit, shared by the client-side
// checks in the admin pages, the server-side check in validateUpload.js, and
// the Cloudinary error translation in errors.js — so all three always quote the
// same number to the user.
//
// 10 MB matches Cloudinary's own per-image upload cap: anything larger is
// rejected upstream with a raw byte-count message, which is exactly what we
// don't want surfacing in a toast.
export const MAX_FILE_SIZE_MB = 10
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024
export const MAX_FILE_SIZE_LABEL = `${MAX_FILE_SIZE_MB} MB`
export const OVERSIZE_MESSAGE = `Image must be under ${MAX_FILE_SIZE_LABEL}.`
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
