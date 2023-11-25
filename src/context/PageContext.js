// ** React Imports
import { createContext, useEffect, useState } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Axios
import axios from 'axios'

// ** Config
import authConfig from 'src/configs/auth'
//import mock from 'src/@fake-db/mock'

// ** Defaults
import { pageData } from 'src/@fake-db/partnerPage'

const PageContext = createContext(pageData)

const PageProvider = ({ children }) => {
  // ** States
  const [formData, setFormData] = useState(pageData)

  return <PageContext.Provider value={{ formData, setFormData }}>{children}</PageContext.Provider>
}

export { PageContext, PageProvider }
