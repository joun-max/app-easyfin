import * as yup from "yup";


export const FormInitialstate = {
    basicDetails:{
      salutation:"",
        firstName:"",
        lastName:"",
        email:"",
        phone:"",
        employmentStatus:"",
        monthlyIncome:"",
        applyingAlone:"",
        residencyStatus:"",
        source:"",
        advisor:"",
        externalId:"",
        note:"",
        financingType:"",
        purchasePrice:"",
        maxDownPayment:"",
        foundProperty:"",
        propertyType:"",
        zip:"",
        city:"",
        capitalRaisingPrice:"",
        currentPropertyValue:"",
        modernizationCost:"",
        constructionCost:"",
        landOwned:"",
        landValue:"",
        landPurchasePrice:"",
        reaseEstateAgentFee:"",
        refinanceAmount:"",
    }
}

export const BasicInfoSchema = yup.object({
  firstName: yup.string().required("Field is required"),
  lastName: yup.string().required("Field is required"),
  phone: yup.string().required("Field is required"),
  email: yup
  .string()
  .email("Enter a valid email")
  .required("Email is required"),
  employmentStatus: yup.string().required("Field is required"),
  monthlyIncome: yup.number().required("Field is required").typeError('Only numbers are allowed'),
  applyingAlone: yup.string().required("Field is required"),
  residencyStatus: yup.string().required("Field is required"),
  purchasePrice: yup.number().required("Field is required"),
  maxDownPayment: yup.number().required("Field is required"),
  zip: yup.number().required("Field is required"),
  city: yup.number().required("Field is required"),
  capitalRaisingPrice: yup.number().required("Field is required"),
  currentPropertyValue: yup.number().required("Field is required"),
  modernizationCost: yup.number().required("Field is required"),
  landOwned: yup.number().required("Field is required"),
  landValue: yup.number().required("Field is required"),
  landPurchasePrice: yup.number().required("Field is required"),
  refinanceAmount: yup.number().required("Field is required"),

});
