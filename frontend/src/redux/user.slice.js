import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  userData:null,
  authInitialized:false
}

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserData:(state,action)=>{
        state.userData=action.payload
    },
    setAuthInitialized:(state,action)=>{
        state.authInitialized=action.payload
    }
  },
})

// Action creators are generated for each case reducer function
export const {setUserData,setAuthInitialized} = userSlice.actions

export default userSlice.reducer
