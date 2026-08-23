import { ApiError } from './errors.js'
import { ALLOWED_IMAGE_TYPES, MAX_FILE_SIZE_BYTES, OVERSIZE_MESSAGE } from './uploadLimits.js';

export const validateImageFile = (file) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new ApiError('Only JPG, PNG, or WebP images are allowed', 400)
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new ApiError(OVERSIZE_MESSAGE, 400)
  }
};
