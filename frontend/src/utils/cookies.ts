export const setToken = (v: string) => sessionStorage.setItem('token', v);
export const getToken = () => sessionStorage.getItem('token');
export const clearToken = () => sessionStorage.removeItem('token');

export const setContactUuid = (v: string) => sessionStorage.setItem('contact_uuid', v);
export const getContactUuid = () => sessionStorage.getItem('contact_uuid');
export const clearContactUuid = () => sessionStorage.removeItem('contact_uuid');
