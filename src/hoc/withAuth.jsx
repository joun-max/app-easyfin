import { useRouter } from "next/router";

const withAuth = Component => {
    const Auth = (props) => {
      // Login data added to props via redux-store (or use react context for example)
      const { isLoggedIn } = props;
      const route = useRouter()
  
      // If user is not logged in, return login component
      if (!isLoggedIn) {
        route.push("/auth/signin")
      }
  
      // If user is logged in, return original component
      return (
        <Component {...props} />
      );
    };
  
    // Copy getInitial props so it will run as well
    if (Component.getInitialProps) {
      Auth.getInitialProps = Component.getInitialProps;
    }
  
    return Auth;
  };
  
  export default withAuth;


 