import { useEffect } from 'react'
import api from '../utils/axios'
import { useDispatch } from 'react-redux'
import { setAuthInitialized, setUserData } from '../redux/user.slice'

function useCurrentUser() {
    const dispatch=useDispatch()
useEffect(()=>{
const get=async ()=>{
    try {
        const {data}=await api.get("/api/me")
       dispatch(setUserData(data.user))
    } catch (error) {
        console.log(error)
    } finally {
        dispatch(setAuthInitialized(true))
    }
}
get()
},[dispatch])
}

export default useCurrentUser
