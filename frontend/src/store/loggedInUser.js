// This pinia store contains state with respect to whether a user is logged in
import { defineStore } from 'pinia'
import { useToast } from 'vue-toastification'
import { loginUser, logoutUser } from '../api/api' // import API calls
import jwt_decode from 'jwt-decode'; // import JSON Web Token decoder to decode the token into the user's information
//Notifications
const toast = useToast()

export const useLoggedInUserStore = defineStore({
  id: 'loggedInUser',
  state: () => {
    return {
      name: "",
      role: "",
      isLoggedIn: false
    }
  },

  actions: {
    async login(username, password) {
      try {
        const token = await loginUser(username, password);
        // Get the user's name and role from the JWT token
        const decodedToken = jwt_decode(token);
        this.$patch({
          isLoggedIn: true,
          role: decodedToken.role,
          name: decodedToken.name
        });
        this.$router.push("/");
        toast.success("Login Sucessful!")
      } catch ( error ) {
        toast.error(error.message)
      }
    },

    logout() {
      logoutUser();
      // Reset value after user log out
      this.$patch({
        name: "",
        role: "",
        isLoggedIn: false
      });
      this.$router.push("/login");
      toast.info("You have been logged out!")
    },

    // F1: Restore the user's login session from localStorage
    restoreSession() {
      const token = localStorage.getItem("authToken");
      if (!token) {
        return false;
      }
      try {
        const decoded = jwt_decode(token);
        // Check if the token is expired
        const currentTime = Date.now() / 1000;
        if (decoded.exp < currentTime) {
          // Token expired: clear localStorage and reset state
          logoutUser();
          return false;
        }
        // Token is valid: restore the user's session
        this.$patch({
          isLoggedIn: true,
          name: decoded.name,
          role: decoded.role
        });
        return true;
      } catch(err) {
        // If the token is invalid, clear localStorage and reset state
        logoutUser();
        return false;
      }
    }
  }
});
