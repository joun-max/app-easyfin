import React, { useState, useEffect, useRef, useMemo } from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import {
  annexFiveDocApi,
  articlesAssociatesDocApi,
  businessInfoDocApi,
  dataProcessingDocApi,
  extractCommercialRegisterDocApi,
  getPartnerProfile,
  moneyLaunderingDocApi,
  partnerContractDocApi,
  personDebtRegisterDocApi,
  personInsolvencyDocApi,
  shareholderListDocApi,
  socialClearanceDocApi,
  taxClearanceDocApi,
  transparencyRegisterExtractDocApi,
  uploadpersonRegistrationCertificatDoc,
} from '@/services/api/private/profile';
// import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';

import NachweiseTab from '@/views/pages/partnerOnboarding/profile/NachweiseTab';
import {
  Typography,
  Box,
  TextField,
  FormControl,
  Button,
  Grid,
  RadioGroup,
  Radio,
  FormControlLabel,
  CircularProgress,
  Stack,
  Divider
} from '@mui/material';
import Translations from '@/layouts/components/Translations';
import * as yup from 'yup';
import { useFormik } from 'formik';
import {
  saveBasicInfo,
  uploadBusinessRegistrationDoc,
  uploadCreditScore,
  uploadInsuranceDoc,
  uploadPartnerPermitDocument,
  uploadPhotoIdDoc,
  uploadPoliceCertificate,
  uploadProof34iDoc,
  uploadTradeRegisterDoc
} from '@/services/api/private/profile';
import { toast } from 'react-toastify';
import Link from 'next/link';
import e from 'cors';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
import { getPermitRequiredDocuments } from '@/utils/permitDocumentHelpers';
const Documents = ({
  profileData,
  user,
  disabled,
  profileId,
  setReload,
  handleBack,
  handleNext,
  activeStep,
  viewMode,
  reload
}) => {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState({
    creditScore: {
      loading: false,
      file: null
    },
    policeCertificate: {
      loading: false,
      file: null
    },
    insurance: {
      loading: false,
      file: null
    },
    personId: {
      loading: false,
      file: null
    },
    proof34iDoc: {
      loading: false,
      file: null
    },
    businessRegistrationDoc: {
      loading: false,
      file: null
    },
    centralBusiness: {
      loading: false,
      file: null
    }
  });
  const [permitDocuments, setPermitDocuments] = useState([]);
  const inputRef = useRef(null);
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'application/pdf'];
  const maxSizeInMB = 25;
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

  const handleClick = () => {
    // Reset input value to allow selecting the same file again
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };
  const formik = useFormik({
    initialValues: {
      haveGoodCreditScore: true,
      haveCriminalRecord: true,
      haveTradeRegistered: false
    },
    onSubmit: (values) => {
      saveProfile(values);
    }
  });
  useEffect(() => {
    formik.setFieldValue('haveGoodCreditScore', profileData?.haveGoodCreditScore);
    formik.setFieldValue('haveCriminalRecord', profileData?.haveCriminalRecord);
    formik.setFieldValue('haveTradeRegistered', profileData?.haveTradeRegistered);
  }, [profileData]);

  const getAllPermitDocuments = (permits = []) => {
    return permits
      .filter((permit) => permit?.active !== false)
      .flatMap((permit) => getPermitRequiredDocuments(permit?.permitKey))
      .map((document) => ({
        ...document,
        loading: false,
        uploaded: false,
        file: null,
        downloadUrl:
          profileData?.permitsDocuments?.find((doc) => doc?.documentKey === document?.key)
            ?.viewUrl || null,
        name:
          profileData?.permitsDocuments?.find((doc) => doc?.documentKey === document?.key)?.name ||
          '',
        fileType:
          profileData?.permitsDocuments?.find((doc) => doc?.documentKey === document?.key)
            ?.fileType || '',
        path:
          profileData?.permitsDocuments?.find((doc) => doc?.documentKey === document?.key)?.path ||
          ''
      }));
  };
  useEffect(() => {
    const documents = getAllPermitDocuments(profileData?.permits);

    setPermitDocuments(documents);
  }, [profileData?.permits]);

  useEffect(() => {
    if (!profileData) return;

    setUploading((prev) => ({
      ...prev,

      creditScore: {
        ...prev.creditScore,
        downloadUrl: profileData?.creditScoreDoc?.downloadUrl || null,
        name: profileData?.creditScoreDoc?.name,
        fileType: profileData?.creditScoreDoc?.fileType
      },

      policeCertificate: {
        ...prev.policeCertificate,
        downloadUrl: profileData?.criminalRecordDoc?.downloadUrl || null,
        name: profileData?.criminalRecordDoc?.name,
        fileType: profileData?.criminalRecordDoc?.fileType
      },

      centralBusiness: {
        ...prev.centralBusiness,
        downloadUrl: profileData?.tradeRegisterDoc?.downloadUrl || null,
        name: profileData?.tradeRegisterDoc?.name,
        fileType: profileData?.tradeRegisterDoc?.fileType
      },

      personId: {
        ...prev.personId,
        downloadUrl: profileData?.photoIdDoc?.downloadUrl || null,
        name: profileData?.photoIdDoc?.name,
        fileType: profileData?.photoIdDoc?.fileType
      },

      insurance: {
        ...prev.insurance,
        downloadUrl: profileData?.insuranceDoc?.downloadUrl || null,
        name: profileData?.insuranceDoc?.name,
        fileType: profileData?.insuranceDoc?.fileType
      },

      proof34iDoc: {
        ...prev.proof34iDoc,
        downloadUrl: profileData?.proof34iDoc?.downloadUrl || null,
        name: profileData?.proof34iDoc?.name,
        fileType: profileData?.proof34iDoc?.fileType
      },

      businessRegistrationDoc: {
        ...prev.businessRegistrationDoc,
        downloadUrl: profileData?.businessRegistrationDoc?.downloadUrl || null,
        name: profileData?.businessRegistrationDoc?.name,
        fileType: profileData?.businessRegistrationDoc?.fileType
      }
    }));
  }, [profileData]);

  const validateDocuments = () => {
    const docs = [
      { key: 'creditScore', message: 'Schufaauskunft ist erforderlich' },
      { key: 'policeCertificate', message: 'Polizeiliches Führungszeugnis ist erforderlich' },
      { key: 'centralBusiness', message: 'Gewerbezentralregister Dokument ist erforderlich' },
      { key: 'personId', message: 'Personalausweis ist erforderlich' },
      { key: 'insurance', message: 'Versicherungsdokument ist erforderlich' }
    ];

    for (const doc of docs) {
      if (!uploading?.[doc.key]?.downloadUrl) {
        toast.error(doc.message);
        return false;
      }
    }

    return true;
  };

  const saveProfile = async (values) => {
    try {
      if (!validateDocuments()) return;
      let sentData = {
        onBoardingStep: handleNext ? activeStep : undefined,
        document: {
          haveGoodCreditScore: values?.haveGoodCreditScore,
          haveCriminalRecord: values?.haveCriminalRecord,
          haveTradeRegistered: values?.haveTradeRegistered
        }
      };
      setLoading(true);
      saveBasicInfo(user.roleId, sentData)
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
            if (handleNext) {
              handleNext();
            }
            if (viewMode) {
              reload();
              viewMode();
            }
            toast.success('Profile updated successfully');
          } else {
            setLoading(false);
            toast.error('Profile updation failed', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch((err) => {
          setLoading(false);

          toast.error('Somthing went wrong', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } catch (error) {
      console.log(error);
    }
  };

  const saveCreditscoreFile = async (e, name) => {
    // let file = partnerOnboarding[name];

    let file = e.target.files[0];

    try {
      if (file && file.name) {
        if (file.size > maxSizeInBytes) {
          toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
          return;
        }
        if (!allowedTypes.includes(file.type)) {
          toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
          return;
        }
        setUploading((prev) => ({
          ...prev,
          creditScore: { ...prev?.creditScore, loading: true, file: file }
        }));
        let key = `media/partner/crscdoc/${Date.now().toString()}`;
        let contentType = file?.type;
        let type = 'PARTNER_DOCUMENT';

        let resUrl = await generateSignedUrl({
          key,
          contentType,
          type
        });

        if (resUrl && resUrl.success && resUrl?.data) {
          let upload = await uploadViaSignedUrl({
            file: file,
            contentType: contentType,
            url: resUrl?.data?.signedUrl
          });

          if (upload && upload?.status === 200) {
            let res = await uploadCreditScore(profileId, {
              name: file.name,
              path: resUrl?.data?.key,
              fileSize: file.size,
              fileType: file?.type
            });
            if (res && res?.success) {
              setReload((prev) => !prev);
              if (viewMode) {
                reload();
              }
              setUploading((prev) => ({
                ...prev,
                creditScore: {
                  ...prev?.creditScore,
                  loading: false,
                  downloadUrl: res?.data?.file?.downloadUrl,
                  name: file.name,
                  fileType: file?.type
                }
              }));
              toast.success('Schufaauskunft Hochgeladen');
            } else {
              toast.error('Failed to save media');
            }
          } else {
            toast.error('Failed to upload document');
          }
        } else {
          toast.error('Failed to get aws signed URL');
        }
      } else {
        toast.error('Bitte wählen Sie eine Datei');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setUploading((prev) => ({
        ...prev,
        creditScore: { ...prev?.creditScore, loading: false }
      }));
    }
  };

  const savePoliceCertificate = async (e, name) => {
    // let file = partnerOnboarding[name];

    let file = e.target.files[0];

    try {
      if (file && file.name) {
        if (file.size > maxSizeInBytes) {
          toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
          return;
        }
        if (!allowedTypes.includes(file.type)) {
          toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
          return;
        }
        setUploading((prev) => ({
          ...prev,
          policeCertificate: { ...prev?.policeCertificate, loading: true, file: file }
        }));
        let key = `media/partner/crrcdoc/${Date.now().toString()}`;
        let contentType = file?.type;
        let type = 'PARTNER_DOCUMENT';

        let resUrl = await generateSignedUrl({
          key,
          contentType,
          type
        });

        if (resUrl && resUrl.success && resUrl?.data) {
          let upload = await uploadViaSignedUrl({
            file: file,
            contentType: contentType,
            url: resUrl?.data?.signedUrl
          });

          if (upload && upload?.status === 200) {
            let res = await uploadPoliceCertificate(profileId, {
              name: file.name,
              path: resUrl?.data?.key,
              fileSize: file.size,
              fileType: file?.type
            });
            if (res && res?.success) {
              setReload((prev) => !prev);
              if (viewMode) {
                reload();
              }
              setUploading((prev) => ({
                ...prev,
                policeCertificate: {
                  ...prev?.creditScore,
                  loading: false,
                  downloadUrl: res?.data?.file?.downloadUrl,
                  name: file.name,
                  fileType: file?.type
                }
              }));
              toast.success('Polizeiliches Führungszeugnis Hochgeladen');
            } else {
              toast.error('Failed to save media');
            }
          } else {
            toast.error('Failed to upload document');
          }
        } else {
          toast.error('Failed to get aws signed URL');
        }
      } else {
        toast.error('Bitte wählen Sie eine Datei');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setUploading((prev) => ({
        ...prev,
        policeCertificate: { ...prev?.policeCertificate, loading: false }
      }));
    }
  };
  const saveCentralBusiness = async (e, name) => {
    // let file = partnerOnboarding[name];

    let file = e.target.files[0];

    try {
      if (file && file.name) {
        if (file.size > maxSizeInBytes) {
          toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
          return;
        }
        if (!allowedTypes.includes(file.type)) {
          toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
          return;
        }
        setUploading((prev) => ({
          ...prev,
          centralBusiness: { ...prev?.centralBusiness, loading: true, file: file }
        }));
        let key = `media/partner/trdregdoc/${Date.now().toString()}`;
        let contentType = file?.type;
        let type = 'PARTNER_DOCUMENT';

        let resUrl = await generateSignedUrl({
          key,
          contentType,
          type
        });

        if (resUrl && resUrl.success && resUrl?.data) {
          let upload = await uploadViaSignedUrl({
            file: file,
            contentType: contentType,
            url: resUrl?.data?.signedUrl
          });

          if (upload && upload?.status === 200) {
            let res = await uploadTradeRegisterDoc(profileId, {
              name: file.name,
              path: resUrl?.data?.key,
              fileSize: file.size,
              fileType: file?.type
            });
            if (res && res?.success) {
              setReload((prev) => !prev);
              if (viewMode) {
                reload();
              }
              setUploading((prev) => ({
                ...prev,
                centralBusiness: {
                  ...prev?.creditScore,
                  loading: false,
                  downloadUrl: res?.data?.file?.downloadUrl,
                  name: file.name,
                  fileType: file?.type
                }
              }));

              toast.success('Personalausweis Hochgeladen');
            } else {
              toast.error('Failed to save media');
            }
          } else {
            toast.error('Failed to upload document');
          }
        } else {
          toast.error('Failed to get aws signed URL');
        }
      } else {
        toast.error('Bitte wählen Sie eine Datei');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setUploading((prev) => ({
        ...prev,
        centralBusiness: { ...prev?.centralBusiness, loading: false }
      }));
    }
  };
  const savePersonId = async (e, name) => {
    // let file = partnerOnboarding[name];

    let file = e.target.files[0];

    try {
      if (file && file.name) {
        if (file.size > maxSizeInBytes) {
          toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
          return;
        }
        if (!allowedTypes.includes(file.type)) {
          toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
          return;
        }
        setUploading((prev) => ({
          ...prev,
          personId: { ...prev?.personId, loading: true, file: file }
        }));
        let key = `media/partner/phtoiddoc/${Date.now().toString()}`;
        let contentType = file?.type;
        let type = 'PARTNER_DOCUMENT';

        let resUrl = await generateSignedUrl({
          key,
          contentType,
          type
        });

        if (resUrl && resUrl.success && resUrl?.data) {
          let upload = await uploadViaSignedUrl({
            file: file,
            contentType: contentType,
            url: resUrl?.data?.signedUrl
          });

          if (upload && upload?.status === 200) {
            let res = await uploadPhotoIdDoc(profileId, {
              name: file.name,
              path: resUrl?.data?.key,
              fileSize: file.size,
              fileType: file?.type
            });
            if (res && res?.success) {
              setReload((prev) => !prev);
              setUploading((prev) => ({
                ...prev,
                personId: {
                  ...prev?.creditScore,
                  loading: false,
                  downloadUrl: res?.data?.file?.downloadUrl,
                  name: file.name,
                  fileType: file?.type
                }
              }));
              toast.success('Personalausweis Hochgeladen');
            } else {
              toast.error('Failed to save media');
            }
          } else {
            toast.error('Failed to upload document');
          }
        } else {
          toast.error('Failed to get aws signed URL');
        }
      } else {
        toast.error('Bitte wählen Sie eine Datei');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setUploading((prev) => ({
        ...prev,
        personId: { ...prev?.personId, loading: false }
      }));
    }
  };
  const saveInsurance = async (e, name) => {
    // let file = partnerOnboarding[name];

    let file = e.target.files[0];

    try {
      if (file && file.name) {
        if (file.size > maxSizeInBytes) {
          toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
          return;
        }
        if (!allowedTypes.includes(file.type)) {
          toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
          return;
        }
        setUploading((prev) => ({
          ...prev,
          insurance: { ...prev?.insurance, loading: true, file: file }
        }));
        let key = `media/partner/insuredoc/${Date.now().toString()}`;
        let contentType = file?.type;
        let type = 'PARTNER_DOCUMENT';

        let resUrl = await generateSignedUrl({
          key,
          contentType,
          type
        });

        if (resUrl && resUrl.success && resUrl?.data) {
          let upload = await uploadViaSignedUrl({
            file: file,
            contentType: contentType,
            url: resUrl?.data?.signedUrl
          });

          if (upload && upload?.status === 200) {
            let res = await uploadInsuranceDoc(profileId, {
              name: file.name,
              path: resUrl?.data?.key,
              fileSize: file.size,
              fileType: file?.type
            });
            if (res && res?.success) {
              setUploading((prev) => ({
                ...prev,
                insurance: {
                  ...prev?.creditScore,
                  loading: false,
                  downloadUrl: res?.data?.file?.downloadUrl,
                  name: file.name,
                  fileType: file?.type
                }
              }));
              setReload((prev) => !prev);
              if (viewMode) {
                reload();
              }
              toast.success('Vermögensschadenhaftpflichtversicherung Hochgeladen');
            } else {
              toast.error('Failed to save media');
            }
          } else {
            toast.error('Failed to upload document');
          }
        } else {
          toast.error('Failed to get aws signed URL');
        }
      } else {
        toast.error('Bitte wählen Sie eine Datei');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setUploading((prev) => ({
        ...prev,
        insurance: { ...prev?.insurance, loading: false }
      }));
    }
  };
  const saveProof34i = async (e, name) => {
    // let file = partnerOnboarding[name];

    let file = e.target.files[0];

    try {
      if (file && file.name) {
        if (file.size > maxSizeInBytes) {
          toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
          return;
        }
        if (!allowedTypes.includes(file.type)) {
          toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
          return;
        }
        setUploading((prev) => ({
          ...prev,
          proof34iDoc: { ...prev?.proof34iDoc, loading: true, file: file }
        }));
        let key = `media/partner/proof34i/${Date.now().toString()}`;
        let contentType = file?.type;
        let type = 'PARTNER_DOCUMENT';

        let resUrl = await generateSignedUrl({
          key,
          contentType,
          type
        });

        if (resUrl && resUrl.success && resUrl?.data) {
          let upload = await uploadViaSignedUrl({
            file: file,
            contentType: contentType,
            url: resUrl?.data?.signedUrl
          });

          if (upload && upload?.status === 200) {
            let res = await uploadProof34iDoc(profileId, {
              name: file.name,
              path: resUrl?.data?.key,
              fileSize: file.size,
              fileType: file?.type
            });
            if (res && res?.success) {
              setUploading((prev) => ({
                ...prev,
                proof34iDoc: {
                  ...prev?.creditScore,
                  loading: false,
                  downloadUrl: res?.data?.file?.downloadUrl,
                  name: file.name,
                  fileType: file?.type
                }
              }));
              setReload((prev) => !prev);
              if (viewMode) {
                reload();
              }
              toast.success('Personalausweis Hochgeladen');
            } else {
              toast.error('Failed to save media');
            }
          } else {
            toast.error('Failed to upload document');
          }
        } else {
          toast.error('Failed to get aws signed URL');
        }
      } else {
        toast.error('Bitte wählen Sie eine Datei');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setUploading((prev) => ({
        ...prev,
        proof34iDoc: { ...prev?.proof34iDoc, loading: false }
      }));
    }
  };

  const saveBusinessRegistration = async (e, name) => {
    // let file = partnerOnboarding[name];

    let file = e.target.files[0];

    try {
      if (file && file.name) {
        if (file.size > maxSizeInBytes) {
          toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
          return;
        }
        if (!allowedTypes.includes(file.type)) {
          toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
          return;
        }
        setUploading((prev) => ({
          ...prev,
          businessRegistrationDoc: { ...prev?.businessRegistrationDoc, loading: true, file: file }
        }));
        let key = `media/partner/businessRegistration/${Date.now().toString()}`;
        let contentType = file?.type;
        let type = 'PARTNER_DOCUMENT';

        let resUrl = await generateSignedUrl({
          key,
          contentType,
          type
        });

        if (resUrl && resUrl.success && resUrl?.data) {
          let upload = await uploadViaSignedUrl({
            file: file,
            contentType: contentType,
            url: resUrl?.data?.signedUrl
          });

          if (upload && upload?.status === 200) {
            let res = await uploadBusinessRegistrationDoc(profileId, {
              name: file.name,
              path: resUrl?.data?.key,
              fileSize: file.size,
              fileType: file?.type
            });
            if (res && res?.success) {
              setUploading((prev) => ({
                ...prev,
                businessRegistrationDoc: {
                  ...prev?.creditScore,
                  loading: false,
                  downloadUrl: res?.data?.file?.downloadUrl,
                  name: file.name,
                  fileType: file?.type
                }
              }));
              setReload((prev) => !prev);
              if (viewMode) {
                reload();
              }
              toast.success('Eintragungsnachweis 34i Hochgeladen');
            } else {
              toast.error('Failed to save media');
            }
          } else {
            toast.error('Failed to upload document');
          }
        } else {
          toast.error('Failed to get aws signed URL');
        }
      } else {
        toast.error('Bitte wählen Sie eine Datei');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setUploading((prev) => ({
        ...prev,
        businessRegistrationDoc: { ...prev?.businessRegistrationDoc, loading: false }
      }));
    }
  };

  const showNamesFile = (data) => {
    switch (data?.fileType) {
      case 'image/png':
      case 'image/jpg':
      case 'image/jpeg':
      case 'image/webp':
        return (
          <Stack direction="row" alignItems={'center'} gap={2} mt={3}>
            <Box>
              <svg xmlns="http://www.w3.org/2000/svg" width={28} height={28} viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M5 3h13a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3m0 1a2 2 0 0 0-2 2v11.59l4.29-4.3l2.5 2.5l5-5L20 16V6a2 2 0 0 0-2-2zm4.79 13.21l-2.5-2.5L3 19a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-1.59l-5.21-5.2zM7.5 6A2.5 2.5 0 0 1 10 8.5A2.5 2.5 0 0 1 7.5 11A2.5 2.5 0 0 1 5 8.5A2.5 2.5 0 0 1 7.5 6m0 1A1.5 1.5 0 0 0 6 8.5A1.5 1.5 0 0 0 7.5 10A1.5 1.5 0 0 0 9 8.5A1.5 1.5 0 0 0 7.5 7"></path>
              </svg>
            </Box>
            <Box>
              <Typography as="p" variant="label3" sx={{ marginTop: '5px' }}>
                {data?.name}
              </Typography>
            </Box>
          </Stack>
        );
      case 'application/pdf':
        return (
          <Stack direction="row" alignItems={'center'} gap={2} mt={3}>
            <Box>
              <svg xmlns="http://www.w3.org/2000/svg" width={35} height={35} viewBox="0 0 32 32">
                <path fill="#909090" d="m24.1 2.072l5.564 5.8v22.056H8.879V30h20.856V7.945z"></path>
                <path fill="#f4f4f4" d="M24.031 2H8.808v27.928h20.856V7.873z"></path>
                <path fill="#7a7b7c" d="M8.655 3.5h-6.39v6.827h20.1V3.5z"></path>
                <path fill="#000" d="M22.472 10.211H2.395V3.379h20.077z"></path>
                <path
                  fill="#464648"
                  d="M9.052 4.534H7.745v4.8h1.028V7.715L9 7.728a2 2 0 0 0 .647-.117a1.4 1.4 0 0 0 .493-.291a1.2 1.2 0 0 0 .335-.454a2.1 2.1 0 0 0 .105-.908a2.2 2.2 0 0 0-.114-.644a1.17 1.17 0 0 0-.687-.65a2 2 0 0 0-.409-.104a2 2 0 0 0-.319-.026m-.189 2.294h-.089v-1.48h.193a.57.57 0 0 1 .459.181a.92.92 0 0 1 .183.558c0 .246 0 .469-.222.626a.94.94 0 0 1-.524.114m3.671-2.306c-.111 0-.219.008-.295.011L12 4.538h-.78v4.8h.918a2.7 2.7 0 0 0 1.028-.175a1.7 1.7 0 0 0 .68-.491a1.9 1.9 0 0 0 .373-.749a3.7 3.7 0 0 0 .114-.949a4.4 4.4 0 0 0-.087-1.127a1.8 1.8 0 0 0-.4-.733a1.6 1.6 0 0 0-.535-.4a2.4 2.4 0 0 0-.549-.178a1.3 1.3 0 0 0-.228-.017m-.182 3.937h-.1V5.392h.013a1.06 1.06 0 0 1 .6.107a1.2 1.2 0 0 1 .324.4a1.3 1.3 0 0 1 .142.526c.009.22 0 .4 0 .549a3 3 0 0 1-.033.513a1.8 1.8 0 0 1-.169.5a1.1 1.1 0 0 1-.363.36a.67.67 0 0 1-.416.106m5.08-3.915H15v4.8h1.028V7.434h1.3v-.892h-1.3V5.43h1.4v-.892"></path>
                <path
                  fill="#000"
                  d="M21.781 20.255s3.188-.578 3.188.511s-1.975.646-3.188-.511m-2.357.083a7.5 7.5 0 0 0-1.473.489l.4-.9c.4-.9.815-2.127.815-2.127a14 14 0 0 0 1.658 2.252a13 13 0 0 0-1.4.288Zm-1.262-6.5c0-.949.307-1.208.546-1.208s.508.115.517.939a10.8 10.8 0 0 1-.517 2.434a4.4 4.4 0 0 1-.547-2.162Zm-4.649 10.516c-.978-.585 2.051-2.386 2.6-2.444c-.003.001-1.576 3.056-2.6 2.444M25.9 20.895c-.01-.1-.1-1.207-2.07-1.16a14 14 0 0 0-2.453.173a12.5 12.5 0 0 1-2.012-2.655a11.8 11.8 0 0 0 .623-3.1c-.029-1.2-.316-1.888-1.236-1.878s-1.054.815-.933 2.013a9.3 9.3 0 0 0 .665 2.338s-.425 1.323-.987 2.639s-.946 2.006-.946 2.006a9.6 9.6 0 0 0-2.725 1.4c-.824.767-1.159 1.356-.725 1.945c.374.508 1.683.623 2.853-.91a23 23 0 0 0 1.7-2.492s1.784-.489 2.339-.623s1.226-.24 1.226-.24s1.629 1.639 3.2 1.581s1.495-.939 1.485-1.035"></path>
                <path fill="#909090" d="M23.954 2.077V7.95h5.633z"></path>
                <path fill="#f4f4f4" d="M24.031 2v5.873h5.633z"></path>
                <path
                  fill="#fff"
                  d="M8.975 4.457H7.668v4.8H8.7V7.639l.228.013a2 2 0 0 0 .647-.117a1.4 1.4 0 0 0 .493-.291a1.2 1.2 0 0 0 .332-.454a2.1 2.1 0 0 0 .105-.908a2.2 2.2 0 0 0-.114-.644a1.17 1.17 0 0 0-.687-.65a2 2 0 0 0-.411-.105a2 2 0 0 0-.319-.026m-.189 2.294h-.089v-1.48h.194a.57.57 0 0 1 .459.181a.92.92 0 0 1 .183.558c0 .246 0 .469-.222.626a.94.94 0 0 1-.524.114m3.67-2.306c-.111 0-.219.008-.295.011l-.235.006h-.78v4.8h.918a2.7 2.7 0 0 0 1.028-.175a1.7 1.7 0 0 0 .68-.491a1.9 1.9 0 0 0 .373-.749a3.7 3.7 0 0 0 .114-.949a4.4 4.4 0 0 0-.087-1.127a1.8 1.8 0 0 0-.4-.733a1.6 1.6 0 0 0-.535-.4a2.4 2.4 0 0 0-.549-.178a1.3 1.3 0 0 0-.228-.017m-.182 3.937h-.1V5.315h.013a1.06 1.06 0 0 1 .6.107a1.2 1.2 0 0 1 .324.4a1.3 1.3 0 0 1 .142.526c.009.22 0 .4 0 .549a3 3 0 0 1-.033.513a1.8 1.8 0 0 1-.169.5a1.1 1.1 0 0 1-.363.36a.67.67 0 0 1-.416.106m5.077-3.915h-2.43v4.8h1.028V7.357h1.3v-.892h-1.3V5.353h1.4v-.892"></path>
              </svg>
            </Box>
            <Box>
              <Typography as="p" variant="label3" sx={{ marginTop: '5px' }}>
                {data?.name}
              </Typography>
            </Box>
          </Stack>
        );

      default:
        return '';
        break;
    }
  };

  const groupedDocuments = useMemo(() => {
    return Object.values(
      permitDocuments.reduce((groups, document) => {
        const groupKey = document.group;

        if (!groups[groupKey]) {
          groups[groupKey] = {
            group: groupKey,
            groupLabel: document.groupLabel,
            documents: []
          };
        }

        groups[groupKey].documents.push(document);

        return groups;
      }, {})
    );
  }, [permitDocuments]);

  const handlePermitDocumentUpload = async (e, document) => {
    const file = e?.target?.files?.[0];

    if (!file) {
      toast.error('Please select a file');
      return;
    }

    try {
      if (file.size > maxSizeInBytes) {
        toast.error(`File size exceeds ${maxSizeInMB} MB.`);
        return;
      }

      if (!allowedTypes.includes(file.type)) {
        toast.error('Invalid file type. Only JPEG, PNG, JPG, WEBP and PDF files are allowed.');
        return;
      }

      // Set loading + selected file immediately
      updatePermitDocument(document.key, {
        loading: true,
        file
      });

      const key = `media/partner/permit/${profileId}/${document.key}/${Date.now()}`;

      const contentType = file.type;

      const type = 'PERMITS_DOCUMENT';

      const resUrl = await generateSignedUrl({
        key,
        contentType,
        type
      });

      if (!resUrl || !resUrl.success || !resUrl.data) {
        toast.error('Failed to get AWS signed URL');
        return;
      }

      const upload = await uploadViaSignedUrl({
        file,
        contentType,
        url: resUrl.data.signedUrl
      });

      if (!upload || upload.status !== 200) {
        toast.error('Failed to upload document');
        return;
      }

      const response = await uploadPartnerPermitDocument(profileId, {
        documentKey: document.key,
        name: file.name,
        path: resUrl.data.key,
        fileSize: file.size,
        fileType: file.type
      });

      if (response?.success) {
        updatePermitDocument(document.key, {
          loading: false,
          uploaded: true,
          file,
          downloadUrl: response?.data?.file?.viewUrl || '',
          name: file.name,
          fileType: file.type,
          path: resUrl.data.key
        });

        toast.success(`${document.label} uploaded successfully`);

        if (viewMode && reload) {
          reload();
        }
      } else {
        toast.error(response?.message || 'Failed to save document');
      }
    } catch (error) {
      console.error('Permit document upload error:', error);

      toast.error(error?.message || 'Failed to upload document');
    } finally {
      updatePermitDocument(document.key, {
        loading: false
      });

      if (e?.target) {
        e.target.value = '';
      }
    }
  };
  const updatePermitDocument = (key, changes) => {
    setPermitDocuments((prev) =>
      prev.map((document) =>
        document.key === key
          ? {
              ...document,
              ...changes
            }
          : document
      )
    );
  };

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <Box>
          <Grid conatiner spacing={4}>
            {!disabled && (
              <Grid item xs={12}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  mt={8}
                  alignItems="center"
                  gap={4}>
                  <Box textAlign="right">
                    {/* <Button variant="contained" type="submit" disabled={loading}>
                      {loading && <CircularProgress size={20} sx={{ marginRight: '5px' }} />}
                      <Translations text="COMMON.SUBMIT" />
                    </Button> */}
                  </Box>
                  <Box>
                    {handleBack && (
                      <Button variant="outlined" onClick={handleBack} size="medium">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1em"
                          height="1em"
                          viewBox="0 0 16 16"
                          style={{ marginRight: '8px' }}>
                          <path d="M0 0h16v16H0z" fill="none" />
                          <path
                            fill="currentColor"
                            fill-rule="evenodd"
                            d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"
                          />
                        </svg>
                        <Translations text="COMMON.BACK" />
                      </Button>
                    )}
                    {viewMode && (
                      <Button variant="outlined" onClick={viewMode} size="medium">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1em"
                          height="1em"
                          viewBox="0 0 16 16"
                          style={{ marginRight: '8px' }}>
                          <path d="M0 0h16v16H0z" fill="none" />
                          <path
                            fill="currentColor"
                            fill-rule="evenodd"
                            d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"
                          />
                        </svg>
                        <Translations text="COMMON.BACK" />
                      </Button>
                    )}
                  </Box>
                </Stack>
              </Grid>
            )}
            {/* <Grid item xs={12}>
              <Typography mt={3}>Gibt es Eintragungen im polizeilichen Führungszeugnis?</Typography>
              <RadioGroup
                row
                value={formik.values.haveCriminalRecord}
                name="haveCriminalRecord"
                onChange={!disabled ? formik.handleChange : () => {}}
                aria-label="simple-radio-haveCriminalRecord">
                <FormControlLabel
                  value={true}
                  control={<Radio />}
                  label={<Translations text="COMMON.YES" />}
                />
                <FormControlLabel
                  value={false}
                  control={<Radio />}
                  label={<Translations text="COMMON.NO" />}
                />
              </RadioGroup>
            </Grid>
            <Grid item xs={12}>
              <Typography mt={3}>Gibt es Eintragungen im Gewerbezentralregister?</Typography>
              <RadioGroup
                row
                value={formik.values.haveTradeRegistered}
                name="haveTradeRegistered"
                onChange={!disabled ? formik.handleChange : () => {}}
                aria-label="simple-radio-haveTradeRegistered">
                <FormControlLabel
                  value={true}
                  control={<Radio />}
                  label={<Translations text="COMMON.YES" />}
                />
                <FormControlLabel
                  value={false}
                  control={<Radio />}
                  label={<Translations text="COMMON.NO" />}
                />
              </RadioGroup>
            </Grid>
            <Grid item xs={12}>
              <Typography mt={3}>
                Lebst du in geordneten Vermögensverhältnissen und hast eine positive Schufaauskunft
              </Typography>
              <RadioGroup
                row
                value={formik.values.haveGoodCreditScore}
                name="haveGoodCreditScore"
                onChange={!disabled ? formik.handleChange : () => {}}
                aria-label="simple-radio-haveGoodCreditScore">
                <FormControlLabel
                  value={true}
                  control={<Radio />}
                  label={<Translations text="COMMON.YES" />}
                />
                <FormControlLabel
                  value={false}
                  control={<Radio />}
                  label={<Translations text="COMMON.NO" />}
                />
              </RadioGroup>
            </Grid> */}
            {/* <Grid item xs={6} mb={3}>
              <Typography as="p" mb={2}>
                Schufaauskunft
              </Typography>
              <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} gap={6} mb={2}>
                {uploading?.creditScore?.downloadUrl && (
                  <Box>
                    <Link
                      target="_blank"
                      href={uploading?.creditScore?.downloadUrl}
                      rel="noopener noreferrer">
                      <Button variant="outlined">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1.5em"
                          height="1.5em"
                          style={{ marginRight: '5px' }}
                          viewBox="0 0 24 24">
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.1}
                            d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                        </svg>
                        Datei anzeigen
                      </Button>
                    </Link>
                  </Box>
                )}
                <Box>
                  <Stack direction="row" alignItems={'center'} gap={4}>
                    <Box>
                      <label htmlFor="creditScore-upload">
                        <Button
                          variant="outlined"
                          component="span"
                          onClick={handleClick}
                          disabled={uploading?.creditScore?.loading}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="1.5em"
                            height="1.5em"
                            style={{ marginRight: '5px' }}
                            viewBox="0 0 32 32">
                            <path
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 22c-9 1-8-10 0-9C6 2 23 2 22 10c10-3 10 13 1 12m-12-4l5-4l5 4m-5-4v15"></path>
                          </svg>
                          Hochladen{' '}
                          {uploading?.creditScore?.loading && (
                            <CircularProgress size={20} sx={{ marginLeft: '10px' }} />
                          )}
                        </Button>
                      </label>
                      <input
                        disabled={uploading?.creditScore?.loading}
                        type="file"
                        accept="image/jpg,image/png,image/jpeg,image/webp,application/pdf"
                        onChange={saveCreditscoreFile}
                        id="creditScore-upload"
                        style={{ display: 'none' }}
                        ref={inputRef}
                      />
                    </Box>
                    <Typography as="p">
                      {uploading?.creditScore?.loading &&
                        uploading?.creditScore?.file &&
                        uploading?.creditScore?.file.name}
                    </Typography>
                    
                  </Stack>
                </Box>
              </Stack>

              {showNamesFile(uploading?.creditScore)}
              <Divider sx={{ borderColor: '#222', margin: '1rem 0 0 0' }} />
            </Grid>
            <Grid item xs={6} mb={3}>
              <Typography as="p" mb={2}>
                Polizeiliches Führungszeugnis
              </Typography>
              <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} gap={6}>
                {uploading?.policeCertificate?.downloadUrl ? (
                  <Link
                    target="_blank"
                    href={uploading?.policeCertificate?.downloadUrl}
                    rel="noopener noreferrer">
                    <Button variant="outlined">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="1.5em"
                        height="1.5em"
                        style={{ marginRight: '5px' }}
                        viewBox="0 0 24 24">
                        <path
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.1}
                          d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                      </svg>
                      Datei anzeigen
                    </Button>
                  </Link>
                ) : (
                  ''
                )}
                <Box>
                  <Stack direction="row" alignItems={'center'} gap={4}>
                    <Box>
                      <label htmlFor="policeCertificate-upload">
                        <Button
                          variant="outlined"
                          component="span"
                          onClick={handleClick}
                          disabled={uploading?.policeCertificate?.loading}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="1.5em"
                            height="1.5em"
                            style={{ marginRight: '5px' }}
                            viewBox="0 0 32 32">
                            <path
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 22c-9 1-8-10 0-9C6 2 23 2 22 10c10-3 10 13 1 12m-12-4l5-4l5 4m-5-4v15"></path>
                          </svg>
                          Hochladen{' '}
                          {uploading?.policeCertificate?.loading && (
                            <CircularProgress size={20} sx={{ marginLeft: '10px' }} />
                          )}
                        </Button>
                      </label>
                      <input
                        disabled={uploading?.policeCertificate?.loading}
                        type="file"
                        accept="image/jpg,image/png,image/jpeg,image/webp,application/pdf"
                        onChange={savePoliceCertificate}
                        id="policeCertificate-upload"
                        style={{ display: 'none' }}
                        ref={inputRef}
                      />
                    </Box>
                    <Typography as="p">
                      {uploading?.policeCertificate?.loading &&
                        uploading?.policeCertificate?.file &&
                        uploading?.policeCertificate?.file.name}
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
              {showNamesFile(uploading?.policeCertificate)}
              <Divider sx={{ borderColor: '#222', margin: '1rem 0 0 0' }} />
            </Grid>
            <Grid item xs={6} mb={3}>
              <Typography as="p" mb={2}>
                Gewerbezentralregister
              </Typography>
              <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} gap={6}>
                {uploading?.centralBusiness?.downloadUrl ? (
                  <Link
                    target="_blank"
                    href={uploading?.centralBusiness?.downloadUrl}
                    rel="noopener noreferrer">
                    <Button variant="outlined">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="1.5em"
                        height="1.5em"
                        style={{ marginRight: '5px' }}
                        viewBox="0 0 24 24">
                        <path
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.1}
                          d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                      </svg>
                      Datei anzeigen
                    </Button>
                  </Link>
                ) : (
                  ''
                )}

                <Box>
                  <Stack direction="row" alignItems={'center'} gap={4}>
                    <Box>
                      <label htmlFor="centralBusiness-upload">
                        <Button
                          variant="outlined"
                          component="span"
                          onClick={handleClick}
                          disabled={uploading?.centralBusiness?.loading}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="1.5em"
                            height="1.5em"
                            style={{ marginRight: '5px' }}
                            viewBox="0 0 32 32">
                            <path
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 22c-9 1-8-10 0-9C6 2 23 2 22 10c10-3 10 13 1 12m-12-4l5-4l5 4m-5-4v15"></path>
                          </svg>
                          Hochladen{' '}
                          {uploading?.centralBusiness?.loading && (
                            <CircularProgress size={20} sx={{ marginLeft: '10px' }} />
                          )}
                        </Button>
                      </label>
                      <input
                        disabled={uploading?.centralBusiness?.loading}
                        type="file"
                        accept="image/jpg,image/png,image/jpeg,image/webp,application/pdf"
                        onChange={saveCentralBusiness}
                        id="centralBusiness-upload"
                        style={{ display: 'none' }}
                        ref={inputRef}
                      />
                    </Box>
                    <Typography as="p">
                      {uploading?.centralBusiness?.loading &&
                        uploading?.centralBusiness?.file &&
                        uploading?.centralBusiness?.file.name}
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
              {showNamesFile(uploading?.centralBusiness)}
              <Divider sx={{ borderColor: '#222', margin: '1rem 0 0 0' }} />
            </Grid>
            <Grid item xs={6} mb={3}>
              <Typography as="p" mb={2}>
                Personalausweis
              </Typography>
              <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} gap={6}>
                {uploading?.personId?.downloadUrl ? (
                  <Link
                    target="_blank"
                    href={uploading?.personId?.downloadUrl}
                    rel="noopener noreferrer">
                    <Button variant="outlined">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="1.5em"
                        height="1.5em"
                        style={{ marginRight: '5px' }}
                        viewBox="0 0 24 24">
                        <path
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.1}
                          d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                      </svg>
                      Datei anzeigen
                    </Button>
                  </Link>
                ) : (
                  ''
                )}
                <Box>
                  <Stack direction="row" alignItems={'center'} gap={4}>
                    <Box>
                      <label htmlFor="personId-upload">
                        <Button
                          variant="outlined"
                          component="span"
                          onClick={handleClick}
                          disabled={uploading?.personId?.loading}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="1.5em"
                            height="1.5em"
                            style={{ marginRight: '5px' }}
                            viewBox="0 0 32 32">
                            <path
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 22c-9 1-8-10 0-9C6 2 23 2 22 10c10-3 10 13 1 12m-12-4l5-4l5 4m-5-4v15"></path>
                          </svg>
                          Hochladen{' '}
                          {uploading?.personId?.loading && (
                            <CircularProgress size={20} sx={{ marginLeft: '10px' }} />
                          )}
                        </Button>
                      </label>
                      <input
                        disabled={uploading?.personId?.loading}
                        type="file"
                        accept="image/jpg,image/png,image/jpeg,image/webp,application/pdf"
                        onChange={savePersonId}
                        id="personId-upload"
                        style={{ display: 'none' }}
                        ref={inputRef}
                      />
                    </Box>
                    <Typography as="p">
                      {uploading?.personId?.loading &&
                        uploading?.personId?.file &&
                        uploading?.personId?.file.name}
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
              {showNamesFile(uploading?.personId)}

              <Divider sx={{ borderColor: '#222', margin: '1rem 0 0 0' }} />
            </Grid>
            <Grid item xs={6} mb={3}>
              <Typography as="p" mb={2}>
                Vermögensschadenhaftpflichtversicherung
              </Typography>
              <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} gap={6}>
                {uploading?.insurance?.downloadUrl ? (
                  <Link
                    target="_blank"
                    href={uploading?.insurance?.downloadUrl}
                    rel="noopener noreferrer">
                    <Button variant="outlined">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="1.5em"
                        height="1.5em"
                        style={{ marginRight: '5px' }}
                        viewBox="0 0 24 24">
                        <path
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.1}
                          d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                      </svg>
                      Datei anzeigen
                    </Button>
                  </Link>
                ) : (
                  ''
                )}
                <Box>
                  <Stack direction="row" alignItems={'center'} gap={4}>
                    <Box>
                      <label htmlFor="insurance-upload">
                        <Button
                          variant="outlined"
                          component="span"
                          onClick={handleClick}
                          disabled={uploading?.insurance?.loading}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="1.5em"
                            height="1.5em"
                            style={{ marginRight: '5px' }}
                            viewBox="0 0 32 32">
                            <path
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 22c-9 1-8-10 0-9C6 2 23 2 22 10c10-3 10 13 1 12m-12-4l5-4l5 4m-5-4v15"></path>
                          </svg>
                          Hochladen{' '}
                          {uploading?.insurance?.loading && (
                            <CircularProgress size={20} sx={{ marginLeft: '10px' }} />
                          )}
                        </Button>
                      </label>
                      <input
                        disabled={uploading?.insurance?.loading}
                        type="file"
                        accept="image/jpg,image/png,image/jpeg,image/webp,application/pdf"
                        onChange={saveInsurance}
                        id="insurance-upload"
                        style={{ display: 'none' }}
                        ref={inputRef}
                      />
                    </Box>
                    <Typography as="p">
                      {uploading?.insurance?.loading &&
                        uploading?.insurance?.file &&
                        uploading?.insurance?.file.name}
                    </Typography>
                  </Stack>
                </Box>
                {showNamesFile(uploading?.insurance)}
              </Stack>
              <Divider sx={{ borderColor: '#222', margin: '1rem 0 0 0' }} />
            </Grid>
            <Grid item xs={6} mb={3}>
              <Typography as="p" mb={2}>
                Eintragungsnachweis 34i
              </Typography>
              <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} gap={6}>
                {uploading?.proof34iDoc?.downloadUrl ? (
                  <Link
                    target="_blank"
                    href={uploading?.proof34iDoc?.downloadUrl}
                    rel="noopener noreferrer">
                    <Button variant="outlined">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="1.5em"
                        height="1.5em"
                        style={{ marginRight: '5px' }}
                        viewBox="0 0 24 24">
                        <path
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.1}
                          d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                      </svg>
                      Datei anzeigen
                    </Button>
                  </Link>
                ) : (
                  ''
                )}
                <Box>
                  <Stack direction="row" alignItems={'center'} gap={4}>
                    <Box>
                      <label htmlFor="proof-upload">
                        <Button
                          variant="outlined"
                          component="span"
                          onClick={handleClick}
                          disabled={uploading?.proof34iDoc?.loading}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="1.5em"
                            height="1.5em"
                            style={{ marginRight: '5px' }}
                            viewBox="0 0 32 32">
                            <path
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 22c-9 1-8-10 0-9C6 2 23 2 22 10c10-3 10 13 1 12m-12-4l5-4l5 4m-5-4v15"></path>
                          </svg>
                          Hochladen{' '}
                          {uploading?.proof34iDoc?.loading && (
                            <CircularProgress size={20} sx={{ marginLeft: '10px' }} />
                          )}
                        </Button>
                      </label>
                      <input
                        disabled={uploading?.proof34iDoc?.loading}
                        type="file"
                        accept="image/jpg,image/png,image/jpeg,image/webp,application/pdf"
                        onChange={saveProof34i}
                        id="proof-upload"
                        style={{ display: 'none' }}
                        ref={inputRef}
                      />
                    </Box>
                    <Typography as="p">
                      {uploading?.proof34iDoc?.loading &&
                        uploading?.proof34iDoc?.file &&
                        uploading?.proof34iDoc?.file.name}
                    </Typography>
                  </Stack>
                </Box>
                {showNamesFile(uploading?.proof34iDoc)}
              </Stack>
              <Divider sx={{ borderColor: '#222', margin: '1rem 0 0 0' }} />
            </Grid>
            <Grid item xs={6} mb={3}>
              <Typography as="p" mb={2}>
                Gewerbeanmeldung
              </Typography>
              <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} gap={6}>
                {uploading?.businessRegistrationDoc?.downloadUrl ? (
                  <Link
                    target="_blank"
                    href={uploading?.businessRegistrationDoc?.downloadUrl}
                    rel="noopener noreferrer">
                    <Button variant="outlined">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="1.5em"
                        height="1.5em"
                        style={{ marginRight: '5px' }}
                        viewBox="0 0 24 24">
                        <path
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.1}
                          d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                      </svg>
                      Datei anzeigen
                    </Button>
                  </Link>
                ) : (
                  ''
                )}
                <Box>
                  <Stack direction="row" alignItems={'center'} gap={4}>
                    <Box>
                      <label htmlFor="registration-upload">
                        <Button
                          variant="outlined"
                          component="span"
                          onClick={handleClick}
                          disabled={uploading?.businessRegistrationDoc?.loading}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="1.5em"
                            height="1.5em"
                            style={{ marginRight: '5px' }}
                            viewBox="0 0 32 32">
                            <path
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 22c-9 1-8-10 0-9C6 2 23 2 22 10c10-3 10 13 1 12m-12-4l5-4l5 4m-5-4v15"></path>
                          </svg>
                          Hochladen{' '}
                          {uploading?.businessRegistrationDoc?.loading && (
                            <CircularProgress size={20} sx={{ marginLeft: '10px' }} />
                          )}
                        </Button>
                      </label>
                      <input
                        disabled={uploading?.businessRegistrationDoc?.loading}
                        type="file"
                        accept="image/jpg,image/png,image/jpeg,image/webp,application/pdf"
                        onChange={saveBusinessRegistration}
                        id="registration-upload"
                        style={{ display: 'none' }}
                        ref={inputRef}
                      />
                    </Box>
                    <Typography as="p">
                      {uploading?.businessRegistrationDoc?.loading &&
                        uploading?.businessRegistrationDoc?.file &&
                        uploading?.businessRegistrationDoc?.file.name}
                    </Typography>
                  </Stack>
                </Box>
                {showNamesFile(uploading?.businessRegistrationDoc)}
              </Stack>
            </Grid> */}
            <Grid item xs={12} mb={3}>
             
              <NachweiseTab
                roleId={user?.roleId}
                profileData={profileData}
                profileId={profileId}
                generateSignedUrl={generateSignedUrl}
                uploadViaSignedUrl={uploadViaSignedUrl}
                documentApis={{
                  identity: uploadPhotoIdDoc,
                  registration: uploadpersonRegistrationCertificatDoc,
                  police: uploadPoliceCertificate,
                  businessRegister: uploadTradeRegisterDoc,
                  schufa: uploadCreditScore,
                  tradeRegistration: uploadBusinessRegistrationDoc,
                  insolvency: personInsolvencyDocApi,
                  debtRegister: personDebtRegisterDocApi,
                  taxClearance: taxClearanceDocApi,
                  socialClearance: socialClearanceDocApi,
                  partnerContract: partnerContractDocApi,
                  extractCommercialRegister: extractCommercialRegisterDocApi,
                  articlesAssociates: articlesAssociatesDocApi,
                  shareholderList: shareholderListDocApi,
                  transparencyRegisterExtract: transparencyRegisterExtractDocApi,
                  businessInfo: businessInfoDocApi,
                  dataProcessing: dataProcessingDocApi,
                  moneyLaundering: moneyLaunderingDocApi,
                  annexFive: annexFiveDocApi

                  // Add the actual save APIs for the remaining documents.
                }}
                toast={toast}
                existingDocuments={{
                  identity: profileData?.photoIdDoc,
                  registration: profileData?.personRegistrationCertificatDoc,
                  police: profileData?.criminalRecordDoc,
                  'business-register': profileData?.tradeRegisterDoc,
                  schufa: profileData?.creditScoreDoc,
                  'debt-register': profileData?.personDebtRegisterDoc,
                  insolvency: profileData?.personInsolvencyDoc,
                  'trade-registration': profileData?.businessRegistrationDoc,
                  'tax-clearance': profileData?.taxClearanceDoc,
                  'social-clearance': profileData?.socialClearanceDoc,
                  'extract-commercial-register': profileData?.extractCommercialRegisterDoc,
                  'articles-associates': profileData?.articlesAssociatesDoc,
                  'shareholder-list': profileData?.shareholderListDoc,
                  'transparency-register-extract': profileData?.transparencyRegisterExtractDoc,
                  'business-info': profileData?.businessInfoDoc,
                  'partner-contract': profileData?.partnerContractDoc,
                  'data-processing': profileData?.dataProcessingDoc,
                  'money-laundering': profileData?.moneyLaunderingDoc,
                  'annex-five': profileData?.annexFiveDoc
                }}
              />
            </Grid>
            <Grid item xs={12} mb={3}>
              {/* {permitDocuments && groupedDocuments?.length > 0 && (
                <Box mt={6}>
                  {groupedDocuments.map((group) => (
                    <Box key={group.group} mb={4}>
                      <Typography component="h6" variant="h6" mb={2}>
                        {group.groupLabel}
                      </Typography>

                      <Box>
                        {group.documents.map((document) => {
                          const isUploaded = !!document.uploaded || !!document.downloadUrl;

                          return (
                            <Box
                              key={document.key}
                              sx={{
                                borderBottom: '1px solid #e5e5e5',
                                py: 1.5
                              }}>
                              <Stack
                                direction={{ xs: 'column', md: 'row' }}
                                alignItems={{ xs: 'flex-start', md: 'center' }}
                                justifyContent="space-between"
                                spacing={2}>
                                
                                <Stack
                                  direction="row"
                                  alignItems="flex-start"
                                  spacing={2}
                                  sx={{ minWidth: 0, flex: 1 }}>
                                 
                                  <Box
                                    sx={{
                                      minWidth: 104,
                                      height: 24,
                                      borderRadius: 20,
                                      border: isUploaded
                                        ? '1px solid #25c76f'
                                        : '1px solid #bdbdbd',
                                      backgroundColor: isUploaded ? '#25c76f' : '#fff',
                                      color: isUploaded ? '#fff' : '#333',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontSize: 13,
                                      lineHeight: 1,
                                      mt: 0.25
                                    }}>
                                    {isUploaded ? 'Vorhanden' : 'Fehlt'}
                                  </Box>

                                  
                                  <Box sx={{ minWidth: 0 }}>
                                    <Typography
                                      component="div"
                                      sx={{
                                        fontSize: 16,
                                        fontWeight: 400,
                                        lineHeight: 1.25
                                      }}>
                                      {document.label}
                                    </Typography>

                                    <Typography
                                      component="div"
                                      sx={{
                                        color: '#999',
                                        fontSize: 15,
                                        lineHeight: 1.25,
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        maxWidth: { xs: 300, md: 550 }
                                      }}>
                                      {isUploaded
                                        ? document.uploadedAt
                                          ? `vermerkt am ${document.uploadedAt} · ${document.name}`
                                          : document.name
                                        : ''}{' '}
                                      
                                    </Typography>
                                  </Box>
                                </Stack>

                                
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  spacing={1}
                                  flexWrap="wrap"
                                  justifyContent="flex-end">
                                  {isUploaded ? (
                                    <>
                                      
                                      {document.downloadUrl && (
                                        <Button
                                          variant="outlined"
                                          size="small"
                                          onClick={() =>
                                            window.open(
                                              document.downloadUrl,
                                              '_blank',
                                              'noopener,noreferrer'
                                            )
                                          }
                                          startIcon={
                                            <svg
                                              width="15"
                                              height="15"
                                              viewBox="0 0 24 24"
                                              fill="none">
                                              <path
                                                d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                              />
                                              <path
                                                d="M14 2V8H20"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                              />
                                              <path
                                                d="M8 13H16M8 17H16"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                                strokeLinecap="round"
                                              />
                                            </svg>
                                          }>
                                          Vorschau
                                        </Button>
                                      )}

                                      
                                      <label htmlFor={`${document.key}-upload`}>
                                        <Button
                                          variant="outlined"
                                          size="small"
                                          component="span"
                                          disabled={document.loading}
                                          startIcon={
                                            document.loading ? (
                                              <CircularProgress size={18} />
                                            ) : (
                                              <svg
                                                width="15"
                                                height="15"
                                                viewBox="0 0 24 24"
                                                fill="none">
                                                <path
                                                  d="M12 16V3"
                                                  stroke="currentColor"
                                                  strokeWidth="1.8"
                                                  strokeLinecap="round"
                                                />
                                                <path
                                                  d="M7 8L12 3L17 8"
                                                  stroke="currentColor"
                                                  strokeWidth="1.8"
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                />
                                                <path
                                                  d="M4 14V19C4 20.1 4.9 21 6 21H18C19.1 21 20 20.1 20 19V14"
                                                  stroke="currentColor"
                                                  strokeWidth="1.8"
                                                  strokeLinecap="round"
                                                />
                                              </svg>
                                            )
                                          }>
                                          Datei ersetzen
                                        </Button>
                                      </label>

                                      
                                    </>
                                  ) : (
                                    <>
                                      
                                      <label htmlFor={`${document.key}-upload`}>
                                        <Button
                                          variant="outlined"
                                          size="small"
                                          component="span"
                                          disabled={document.loading}
                                          startIcon={
                                            document.loading ? (
                                              <CircularProgress size={15} />
                                            ) : (
                                              <svg
                                                width="15"
                                                height="15"
                                                viewBox="0 0 24 24"
                                                fill="none">
                                                <path
                                                  d="M12 16V3"
                                                  stroke="currentColor"
                                                  strokeWidth="1.8"
                                                  strokeLinecap="round"
                                                />
                                                <path
                                                  d="M7 8L12 3L17 8"
                                                  stroke="currentColor"
                                                  strokeWidth="1.8"
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                />
                                                <path
                                                  d="M4 14V19C4 20.1 4.9 21 6 21H18C19.1 21 20 20.1 20 19V14"
                                                  stroke="currentColor"
                                                  strokeWidth="1.8"
                                                  strokeLinecap="round"
                                                />
                                              </svg>
                                            )
                                          }>
                                          Hochladen
                                        </Button>
                                      </label>

                                      
                                    </>
                                  )}
                                </Stack>
                              </Stack>

                              <input
                                id={`${document.key}-upload`}
                                type="file"
                                accept="image/jpg,image/png,image/jpeg,image/webp,application/pdf"
                                onChange={(e) => handlePermitDocumentUpload(e, document)}
                                style={{ display: 'none' }}
                                disabled={document.loading}
                              />
                            </Box>
                          );
                        })}
                      </Box>
                    </Box>
                  ))}
                </Box>
              )} */}
            </Grid>
            {!disabled && (
              <Grid item xs={12}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  mt={8}
                  alignItems="center"
                  gap={4}>
                  <Box textAlign="right">
                    {/* <Button variant="contained" type="submit" disabled={loading}>
                      {loading && <CircularProgress size={20} sx={{ marginRight: '5px' }} />}
                      <Translations text="COMMON.SUBMIT" />
                    </Button> */}
                  </Box>
                  <Box>
                    {handleBack && (
                      <Button variant="outlined" onClick={handleBack} size="medium">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1em"
                          height="1em"
                          viewBox="0 0 16 16"
                          style={{ marginRight: '8px' }}>
                          <path d="M0 0h16v16H0z" fill="none" />
                          <path
                            fill="currentColor"
                            fill-rule="evenodd"
                            d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"
                          />
                        </svg>
                        <Translations text="COMMON.BACK" />
                      </Button>
                    )}
                    {viewMode && (
                      <Button variant="outlined" onClick={viewMode} size="medium">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1em"
                          height="1em"
                          viewBox="0 0 16 16"
                          style={{ marginRight: '8px' }}>
                          <path d="M0 0h16v16H0z" fill="none" />
                          <path
                            fill="currentColor"
                            fill-rule="evenodd"
                            d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"
                          />
                        </svg>
                        <Translations text="COMMON.BACK" />
                      </Button>
                    )}
                  </Box>
                </Stack>
              </Grid>
            )}
          </Grid>
        </Box>

        {/* Permits dynamic document storing */}
      </form>
    </>
  );
};

export default Documents;
