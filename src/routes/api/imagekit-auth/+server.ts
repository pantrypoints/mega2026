// src/routes/api/imagekit-auth/+server.ts
import ImageKit from 'imagekit';
import { json, error } from '@sveltejs/kit';
import { env as publicEnv } from '$env/dynamic/public';
import { env as privateEnv } from '$env/dynamic/private';

export const GET = async () => {
    const urlEndpoint = publicEnv.PUBLIC_IMAGEKIT_URL_ENDPOINT;
    const publicKey   = publicEnv.PUBLIC_IMAGEKIT_PUBLIC_KEY;
    const privateKey  = privateEnv.IMAGEKIT_PRIVATE_KEY;

    if (!urlEndpoint || !publicKey || !privateKey) {
        throw error(500, 'ImageKit environment variables are not configured');
    }

    // Instantiate per-request (cheap) so it picks up dynamic env at runtime
    const imagekit = new ImageKit({ urlEndpoint, publicKey, privateKey });

    return json(imagekit.getAuthenticationParameters());
};



// import ImageKit from 'imagekit';
// import { json } from '@sveltejs/kit';
// import { PUBLIC_IMAGEKIT_URL_ENDPOINT, PUBLIC_IMAGEKIT_PUBLIC_KEY } from '$env/static/public';
// import { IMAGEKIT_PRIVATE_KEY } from '$env/static/private';

// const imagekit = new ImageKit({
//     urlEndpoint: PUBLIC_IMAGEKIT_URL_ENDPOINT,
//     publicKey: PUBLIC_IMAGEKIT_PUBLIC_KEY,
//     privateKey: IMAGEKIT_PRIVATE_KEY
// });

// export const GET = async () => {
//     const authParams = imagekit.getAuthenticationParameters();
//     return json(authParams);
// };