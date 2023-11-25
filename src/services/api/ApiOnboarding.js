import LocalServices from "../LocalServices/index";
import axios from "axios";

export class ApiOnboarding {
  static getOnboardingData(id) {
    const options = {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
    };

    return axios
      .post(`${process.env.API_URL}/partner/${id}/onboarding/getData`, options)
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }

  static saveBasicInfo(id, data) {
    const options = {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/onboarding/basicInfo`,
        data,
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }

  static saveAgentInfo(id, data) {
    const options = {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/onboarding/agentInfo`,
        data,
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }

  
  static saveTaxInfoInfo(id, data) {
    const options = {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/onboarding/taxInfo`,
        data,
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }


  static saveLegalInfo(id, data) {
    const options = {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/onboarding/legalDocs`,
        data,
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }

  static saveImpressum(id, data) {
    const options = {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/onboarding/impressum`,
        data,
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }
  static saveCompany(id) {
    const options = {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/onboarding/companyInfo`,
        {},
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }
  
  static complete(id, data) {
    const options = {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/onboarding/complete`,
        data,
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }

  static uploadCreditScore(id, data,name,Progress) {
    const options = {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
      onUploadProgress: data => {
        console.log(data.loaded, data.total)

        //Set the progress value to show the progress bar
        Progress(Math.round((100 * data.loaded) / data.total),name)
      }
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/uploadCreditCardDoc`,
        data,
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }
  static uploadPoliceDoc(id, data,name,Progress) {
    const options = {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
      onUploadProgress: data => {
        console.log(data.loaded, data.total)

        //Set the progress value to show the progress bar
        Progress(Math.round((100 * data.loaded) / data.total),name)
      }
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/uploadCriminalRecordDoc`,
        data,
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }
  static uploadTradeDoc(id, data,name,Progress) {
    const options = {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
      onUploadProgress: data => {
        console.log(data.loaded, data.total)

        //Set the progress value to show the progress bar
        Progress(Math.round((100 * data.loaded) / data.total),name)
      }
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/uploadTradeRegisterDoc`,
        data,
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }
  static uploadPhotoIdDoc(id, data,name,Progress) {
    const options = {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
      onUploadProgress: data => {
        console.log(data.loaded, data.total)

        //Set the progress value to show the progress bar
        Progress(Math.round((100 * data.loaded) / data.total),name)
      }
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/uploadPhotoIdDoc`,
        data,
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }
  static uploadInsuranceDoc(id, data,name,Progress) {
    const options = {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
      onUploadProgress: data => {
        console.log(data.loaded, data.total)

        //Set the progress value to show the progress bar
        Progress(Math.round((100 * data.loaded) / data.total),name)
      }
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/uploadInsuranceDoc`,
        data,
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }
  static uploadAvatarDoc(id, data,name,Progress) {
    const options = {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
      onUploadProgress: data => {
        console.log(data.loaded, data.total)

        //Set the progress value to show the progress bar
        Progress(Math.round((100 * data.loaded) / data.total),name)
      }
    };

    return axios
      .post(`${process.env.API_URL}/partner/${id}/uploadAvatar`, data, options)
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }
  static uploadCompanyLogoDoc(id, data,name,Progress) {
    const options = {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
      onUploadProgress: data => {
        console.log(data.loaded, data.total)

        //Set the progress value to show the progress bar
        Progress(Math.round((100 * data.loaded) / data.total),name)
      }
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/uploadCompanyLogo`,
        data,
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }
  static uploadBuildingPicture(id, data,name,Progress) {
    const options = {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${LocalServices.getServices("token")}`,
      },
      onUploadProgress: data => {
        console.log(data.loaded, data.total)

        //Set the progress value to show the progress bar
        Progress(Math.round((100 * data.loaded) / data.total),name)
      }
    };

    return axios
      .post(
        `${process.env.API_URL}/partner/${id}/uploadBuildingPicture`,
        data,
        options
      )
      .then((res) => res.data)
      .catch((err) => err.response.data);
  }
}
