import axios from 'axios'

//inicializacao
const api=axios.create({
    baseURL: 'http://localhost:8080/apiP/v1P'
})

api.interceptors.request.use(
    config => {
        const token = sessionStorage.getItem('token')

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        return config
    },
    error => {
        return Promise.reject(error)
    }
)

export default api