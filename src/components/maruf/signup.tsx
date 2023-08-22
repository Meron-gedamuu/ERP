import {useEffect,useState} from 'react';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import { Select,MenuItem,FormControl,InputLabel } from '@mui/material';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Link from '@mui/material/Link';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import {Container} from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import GoogleIcon from '@mui/icons-material/Google';
import FacebookIcon from '@mui/icons-material/Facebook';
import {FcGoogle} from 'react-icons/fc'
import { GridSvg,GoogleXs,StyledAnchor,GoogleSm,StyledLink,AnimateTitle} from '../style/style';
import {useNavigate} from "react-router-dom"
import {useGetRolesQuery, useRegisterMutation} from '../service/user_api'
// import { validateusername } from '../helper/helper';
import Alert from '@mui/material/Alert';
import CircularProgress from "@mui/material/CircularProgress";
import Tooltip from '@mui/material/Tooltip';

const theme = createTheme();
export default function SignUp() {
  const [firstName,setFirstName]=useState('')
  const [lastName,setLastName]=useState('')
  const [username,setusername]=useState('')
  const [password,setPassword]=useState('')
  const [confirmPassword,setConfirmPassword]=useState('')

  const [firstNameError,setFirstNameError]=useState('')
  const [isFirstNameValid,setIsFirstNameValid]=useState(true)
  const [lastNameError,setLastNameError]=useState('')
  const [isLastNameValid,setIsLastNameValid]=useState(true)
  const [usernameError,setusernameError]=useState('')
  const [isusernameValid,setIsusernameValid]=useState(true)
  const [passwordError,setPasswordError]=useState('')
  const [isPasswordValid,setIsPasswordValid]=useState(true)
  const [confirmPasswordError,setConfirmPasswordError]=useState('')
  const [isConfirmPasswordValid,setIsConfirmPasswordValid]=useState(true)


  const [register,{data, isLoading,isError,isSuccess,error}]=useRegisterMutation()
  const {data:roleData,isFetching,refetch}=useGetRolesQuery('LKUP000000500')
  const navigate=useNavigate()

  
  // if(isSuccess){
  //   alert("user registerd")
  // }
  const usernameValidate=()=>{
    !username?setIsusernameValid(false):setIsusernameValid(true)
    !username?setusernameError("Please fill out this field"):setusernameError("")
    // const val_username=validateusername(username)
    // username&&!val_username&&setIsusernameValid(false)
    // username&&!val_username&&setusernameError("username not valid")
  }

  const passwordValidate=()=>{
    !password?setIsPasswordValid(false):setIsPasswordValid(true)
    !password?setPasswordError("Please fill out this field"):setPasswordError("")
    if(password&&password.length<6)
    {
      setIsPasswordValid(false)
      setPasswordError("password length mus be more than six")
    }
    
  }
  const confirmPasswordValidate=()=>{
    !confirmPassword?setIsConfirmPasswordValid(false):setIsConfirmPasswordValid(true)
    !confirmPassword?setConfirmPasswordError("Please fill out this field"):setConfirmPasswordError("")
    if(confirmPassword&&password!==confirmPassword)
    {
      setIsConfirmPasswordValid(false)
      setConfirmPasswordError("password not match")
    }
    
  }

  const firstNameValidate=()=>{
      !firstName?setIsFirstNameValid(false):setIsFirstNameValid(true)
      !firstName?setFirstNameError("Please fill out this field"):setFirstNameError("")
      
    }
    const lastNameValidate=()=>{
      !lastName?setIsLastNameValid(false):setIsLastNameValid(true)
      !lastName?setLastNameError("Please fill out this field"):setLastNameError("")
      
    }
    const [selectedRole, setSelectedRole] = useState(roleData && roleData.length > 0 ? roleData[0].code : "");
    const handleRoleChange = (event:any) => {
      const selectedRoleCode = event.target.value;
      setSelectedRole(selectedRoleCode);
      // Perform any necessary actions based on the selected role code
      // ...
    };
    const [selectedGender, setSelectedGender] = useState("10");
    const handleGenderChange = (event:any) => {
      const selectedGenderCode = event.target.value;
      setSelectedGender(selectedGenderCode);
      // Perform any necessary actions based on the selected role code

      // ...
    };
    const registerHandler = () => {
      firstName&&setIsFirstNameValid(true)
      lastName&&setIsLastNameValid(true)

    if(firstName&&selectedRole&&selectedGender&&lastName&&username&&password&&confirmPassword&&isFirstNameValid&&
      isLastNameValid&&isusernameValid&&isPasswordValid&&password===confirmPassword)
    {
      
      register({
          firstName,
          lastName,
          username,
          role:selectedRole,
          gender:selectedGender,
          objectStateDefinition:"OSD000000041",
          organizationUnit:"OUD000000049",
          preference:"PREFE000000811",
          password,
          confirmPassword
        })
      return
    }
      !firstName&&setIsFirstNameValid(false)
      !firstName&&setFirstNameError("Please fill out this field")
      !lastName&&setIsLastNameValid(false)
      !lastName&&setLastNameError("Please fill out this field")
      !username&&setIsusernameValid(false)
      !username&&setusernameError("Please fill out this field")
      !password&&setIsPasswordValid(false)
      !password&&setPasswordError("Please fill out this field")
      !confirmPassword&&setIsConfirmPasswordValid(false)
      !confirmPassword&&setConfirmPasswordError("Please fill out this field")
      if(confirmPassword&&password!==confirmPassword)
    {
      setIsConfirmPasswordValid(false)
      setConfirmPasswordError("password not match")
    }

  };
  useEffect(()=>{
if(data&&isSuccess){
  navigate('/login')
}
},[data])
  useEffect(()=>{
if(roleData?.length>=1){
  setSelectedRole(roleData[0].code)
}
},[roleData])

  return (
    <ThemeProvider theme={theme}>
   <Container>
      <Grid container spacing={2} 
      alignItems="center"
     justifyContent="center"
     style={{ minHeight: '100vh' }}>
              <GridSvg item sm={6}>
              <img src="https://mdbcdn.b-cdn.net/img/Photos/new-templates/bootstrap-login-form/draw2.svg" className="img-fluid" alt="Phone image" />
              </GridSvg>
            <Grid item sm={6} xs={12}>
              <Grid container spacing={2}
               alignItems="center"
               justifyContent="center">
              <Grid xs={12}>
                <AnimateTitle
                animate={{
                  color:'#583b49',
                  fontSize:'30px',
                  y:-30
              }}
                >
                 FOOR LOOP</AnimateTitle>
              </Grid>

              {/* <Grid item sm={6} md={5}>        
              <GoogleSm>
              <FcGoogle size={27} style={{float:'left'}}/> 
              <StyledAnchor href='http://localhost:7000/auth/google'>Google</StyledAnchor>

            </GoogleSm>
              </Grid> */}

              {/* <Grid item sm={6} md={5}>
              <GoogleSm>
           <FacebookIcon style={{color:"#3B5998",fontSize:'27px',float:'left'}}/>
           <StyledAnchor href='http://localhost:7000/auth/facebook'>Facebook</StyledAnchor> 
            </GoogleSm>
              </Grid> */}

              <Grid item xs={10} sm={12} md={10}>
              {isError&& <Alert style={{marginTop:'15px'}} severity="error">{(error as any).data?.message||"connection error, please try again"}</Alert>}
              </Grid>
                <Grid item xs={10} sm={6} md={5}>
                <Tooltip title={firstNameError} arrow open={!isFirstNameValid}>
                <TextField
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  autoComplete="given-name"
                  error={!isFirstNameValid}
                  onBlur={firstNameValidate}
                  name="firstName"
                  required
                  fullWidth
                  id="firstName"
                  label="First Name"
                  autoFocus
                />
                </Tooltip>
              </Grid>
              <Grid item xs={10} sm={6} md={5}>
              <Tooltip title={lastNameError} arrow open={!isLastNameValid}>
                <TextField
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  error={!isLastNameValid}
                  onBlur={lastNameValidate}
                  required
                  fullWidth
                  id="lastName"
                  label="Last Name"
                  name="lastName"
                  autoComplete="family-name"
                />
                </Tooltip>
              </Grid>
              <Grid item xs={10} sm={6} md={5}>
              <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">Gender</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={selectedGender}
                onChange={handleGenderChange}
                label="Age">
                <MenuItem value={"10"}>Male</MenuItem>
                <MenuItem value={"20"}>Female</MenuItem>
              </Select>
            </FormControl>
              </Grid>

              <Grid item xs={10} sm={6} md={5}>
              <FormControl fullWidth>
              <InputLabel id="role">Role</InputLabel>
              <Select
                labelId="role"
                id="roles"
                value={selectedRole}
                label="Role"
                onChange={handleRoleChange}
                >
                {roleData?.map((r:any)=><MenuItem value={r.code}>{r.description}</MenuItem>)}
              </Select>
            </FormControl>
              </Grid>
              <Grid item xs={10} sm={12} md={10}>
              <Tooltip title={usernameError} arrow open={!isusernameValid}>
                <TextField
                value={username}
                onChange={(event) => setusername(event.target.value)}
                  error={!isusernameValid}
                  onBlur={usernameValidate}
                  required
                  fullWidth
                  id="username"
                  label="Username"
                  name="username"
                  autoComplete="username"
                />
                </Tooltip>
              </Grid>
              <Grid item xs={10} sm={12} md={10}>
              <Tooltip title={passwordError} arrow open={!isPasswordValid}>
                <TextField
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                  error={!isPasswordValid}
                  onBlur={passwordValidate}
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type="password"
                  id="password"
                  autoComplete="new-password"
                />
                </Tooltip>
              </Grid>
              <Grid item xs={10} sm={12} md={10}>
              <Tooltip title={confirmPasswordError} arrow open={!isConfirmPasswordValid}>
                <TextField
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                error={!isConfirmPasswordValid}
                onBlur={confirmPasswordValidate}
                  required
                  fullWidth
                  name="confirmPassword"
                  label="Confirm Password"
                  type="password"
                  id="confirmPassword"
                  autoComplete="new-password"
                />
                </Tooltip>
              </Grid>

              <Grid item xs={10} sm={12} md={10}>
              <Button
              onClick={registerHandler}
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2,p:1 }}
            >
          {!isLoading?"Sign Up" :<CircularProgress color='secondary' size={18}/>}
              
            </Button>
            </Grid>

          </Grid>
          
            <Grid container justifyContent="flex-end">
              <Grid item md={5} textAlign='center'>
                <StyledLink onClick={()=>{navigate("/login")}} variant="body2">
                  Already have an account? Sign in
                </StyledLink>
              </Grid>
            </Grid>
        </Grid>
             
            </Grid>
            </Container>
  </ThemeProvider>
  );
}
