import { Button, Stack, Typography, Box, Grid } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import { DocumentCard } from './components';
import Translations from '@/layouts/components/Translations';
import { getPermitRequiredDocuments } from '@/utils/permitDocumentHelpers';
import { ToastContainer } from 'react-toastify';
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
  uploadBusinessRegistrationDoc,
  uploadCreditScore,
  uploadInsuranceDoc,
  uploadpersonRegistrationCertificatDoc,
  uploadPhotoIdDoc,
  uploadPoliceCertificate,
  uploadTradeRegisterDoc
} from '@/services/api/private/profile';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';

import NachweiseTab from '@/views/pages/partnerOnboarding/profile/NachweiseTab';
const Documents = ({ user, loading, editMode }) => {
  const [permitDocuments, setPermitDocuments] = useState([]);
  const getAllPermitDocuments = (permits = []) => {
    // console.log('profileData?.permitDocuments', profileData?.permitsDocuments);
    return permits
      .filter((permit) => permit?.active !== false)
      .flatMap((permit) => getPermitRequiredDocuments(permit?.permitKey))
      .map((document) => ({
        ...document,
        loading: false,
        uploaded: false,
        file: null,
        fileSize:
          user?.permitsDocuments?.find((doc) => doc?.documentKey === document?.key)?.fileSize || '',
        downloadUrl:
          user?.permitsDocuments?.find((doc) => doc?.documentKey === document?.key)?.viewUrl ||
          null,
        name: user?.permitsDocuments?.find((doc) => doc?.documentKey === document?.key)?.name || '',
        fileType:
          user?.permitsDocuments?.find((doc) => doc?.documentKey === document?.key)?.fileType || '',
        path: user?.permitsDocuments?.find((doc) => doc?.documentKey === document?.key)?.path || ''
      }));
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

  useEffect(() => {
    const documents = getAllPermitDocuments(user?.permits);

    setPermitDocuments(documents);
  }, [user?.permits]);

  return (
    <>
      <Stack direction={'row'} justifyContent={'space-between'} alignItems={'center'} mb={5}>
        <Typography as="h4" variant="h4">
          <Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.TITLE" />
        </Typography>
        <Box textAlign={'right'} mt={3}>
          {editMode && (
            <Button variant="outlined" onClick={editMode} size="small">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                style={{ marginRight: '8px' }}>
                <path d="M0 0h24v24H0z" fill="none" />
                <g
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2">
                  <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1" />
                  <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3" />
                </g>
              </svg>

              <Translations text="INVITES.EDIT" />
            </Button>
          )}
        </Box>
      </Stack>
      <Grid container rowGap={4}>
        {/* <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.CREDIT_SCORE" />}
            fileName={user?.creditScoreDoc?.name}
            fileSize={user?.creditScoreDoc?.fileSize}
            fileType={user?.creditScoreDoc?.fileType}
            link={user?.creditScoreDoc?.downloadUrl}
          />
        </Grid>
        <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.CRIMINAL_RECORD" />}
            fileName={user?.criminalRecordDoc?.name}
            fileSize={user?.criminalRecordDoc?.fileSize}
            fileType={user?.criminalRecordDoc?.fileType}
            link={user?.criminalRecordDoc?.downloadUrl}
          />
        </Grid>
        <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.TRADE_REGISTER" />}
            fileName={user?.tradeRegisterDoc?.name}
            fileSize={user?.tradeRegisterDoc?.fileSize}
            fileType={user?.tradeRegisterDoc?.fileType}
            link={user?.tradeRegisterDoc?.downloadUrl}
          />
        </Grid>
        <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.PHOTO_ID" />}
            fileName={user?.photoIdDoc?.name}
            fileSize={user?.photoIdDoc?.fileSize}
            fileType={user?.photoIdDoc?.fileType}
            link={user?.photoIdDoc?.downloadUrl}
          />
        </Grid>
        <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.LIABILITY_INSURANCE" />}
            fileName={user?.insuranceDoc?.name}
            fileSize={user?.insuranceDoc?.fileSize}
            fileType={user?.insuranceDoc?.fileType}
            link={user?.insuranceDoc?.downloadUrl}
          />
        </Grid>
        <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.PROOF_34I" />}
            fileName={user?.proof34iDoc?.name}
            fileSize={user?.proof34iDoc?.fileSize}
            fileType={user?.proof34iDoc?.fileType}
            link={user?.proof34iDoc?.downloadUrl}
          />
        </Grid>
        <Grid item xs={12}>
          <DocumentCard
            loading={loading}
            name={<Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.BUSINESS_REGISTRATION" />}
            fileName={user?.businessRegistrationDoc?.name}
            fileSize={user?.businessRegistrationDoc?.fileSize}
            fileType={user?.businessRegistrationDoc?.fileType}
            link={user?.businessRegistrationDoc?.downloadUrl}
          />
        </Grid> */}
        <Grid item xs={12}>
          <NachweiseTab
            editMode={false}
            roleId={user?.roleId}
            profileData={user}
            // profileId={profileId}
            // generateSignedUrl={generateSignedUrl}
            // uploadViaSignedUrl={uploadViaSignedUrl}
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
            // toast={toast}
            existingDocuments={{
              identity: user?.photoIdDoc,
              registration: user?.personRegistrationCertificatDoc,
              police: user?.criminalRecordDoc,
              'business-register': user?.tradeRegisterDoc,
              schufa: user?.creditScoreDoc,
              'debt-register': user?.personDebtRegisterDoc,
              insolvency: user?.personInsolvencyDoc,
              'trade-registration': user?.businessRegistrationDoc,
              'tax-clearance': user?.taxClearanceDoc,
              'social-clearance': user?.socialClearanceDoc,
              'extract-commercial-register': user?.extractCommercialRegisterDoc,
              'articles-associates': user?.articlesAssociatesDoc,
              'shareholder-list': user?.shareholderListDoc,
              'transparency-register-extract': user?.transparencyRegisterExtractDoc,
              'business-info': user?.businessInfoDoc,
              'partner-contract': user?.partnerContractDoc,
              'data-processing': user?.dataProcessingDoc,
              'money-laundering': user?.moneyLaunderingDoc,
              'annex-five': user?.annexFiveDoc
            }}
          />
        </Grid>
        {/* {permitDocuments && groupedDocuments?.length > 0 && (
          <Grid item xs={12}>
            {groupedDocuments.map((group) => (
              <Box key={group.group} mb={4}>
                <Typography component="h6" variant="h6" mb={2}>
                  {group.groupLabel}
                </Typography>

                <Box>
                  {group.documents.map((document) => {
                    return (
                      <Box key={document.key} mb={4}>
                        <DocumentCard
                          loading={loading}
                          name={document.label}
                          fileName={document?.name}
                          fileSize={document?.fileSize}
                          fileType={document?.fileType}
                          link={document?.downloadUrl}
                        />
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            ))}
          </Grid>
        )} */}
      </Grid>
      <ToastContainer position="bottom-left" />
    </>
  );
};

export default Documents;


