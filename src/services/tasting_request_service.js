import { post } from './api'

export const sendTastingRequest = async (payload) => {
    return await post('/tasting-requests', payload)
}

export default {
    sendTastingRequest,
}
