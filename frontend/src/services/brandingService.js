import api from '../api/axiosClient';
import { assetUrl } from '../utils/assetUrl';

const absoluteLogoUrl = (url) => assetUrl(url);

let logoPromise = null;
const imageCache = new Map();

export const brandingService = {
  getLogo: async () => {
    if (!logoPromise) {
      logoPromise = api
        .get('/settings/logo')
        .then((res) => absoluteLogoUrl(res.data.data.url))
        .catch((err) => {
          logoPromise = null;
          throw err;
        });
    }
    return logoPromise;
  },
  getHero: async () => {
    if (!imageCache.has('hero')) {
      imageCache.set(
        'hero',
        api
          .get('/settings/hero')
          .then((res) => absoluteLogoUrl(res.data.data.url))
          .catch((err) => {
            imageCache.delete('hero');
            throw err;
          }),
      );
    }
    return imageCache.get('hero');
  },
  uploadLogo: async (file) => {
    const body = new FormData();
    body.append('logo', file, 'brand-logo.svg');
    logoPromise = null;
    return absoluteLogoUrl((await api.post('/settings/logo', body)).data.data.url);
  },
  removeLogo: async () => {
    logoPromise = null;
    await api.delete('/settings/logo');
  },
  uploadHero: async (file) => {
    const body = new FormData();
    body.append('image', file, 'hero-background.webp');
    imageCache.delete('hero');
    return absoluteLogoUrl((await api.post('/settings/hero', body)).data.data.url);
  },
  removeHero: async () => {
    imageCache.delete('hero');
    await api.delete('/settings/hero');
  },
  getManagedImage: async (slot) => {
    if (!imageCache.has(slot)) {
      imageCache.set(
        slot,
        api
          .get(`/settings/images/${slot}`)
          .then((res) => absoluteLogoUrl(res.data.data.url))
          .catch((err) => {
            imageCache.delete(slot);
            throw err;
          }),
      );
    }
    return imageCache.get(slot);
  },
  uploadManagedImage: async (slot, file) => {
    const body = new FormData();
    body.append('image', file, `${slot}-image.webp`);
    imageCache.delete(slot);
    return absoluteLogoUrl((await api.post(`/settings/images/${slot}`, body)).data.data.url);
  },
  removeManagedImage: async (slot) => {
    imageCache.delete(slot);
    await api.delete(`/settings/images/${slot}`);
  },
};
