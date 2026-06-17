import { Checkbox, Collapse, Stack, Typography, Box, CircularProgress } from '@mui/material';
import React, { useEffect, useState } from 'react';
import Linkify from 'linkify-react';
import { fetchBankDocumentsList, postBankDocumentsStatus } from '@/services/api';
import { useRouter } from 'next/router';
import { useParams, useSearchParams } from 'next/navigation';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import {
  decrementConfirmBank,
  incrementConfirmBank,
  setBankReqiredCount,
  totalConfirmCountBank,
  totalCountBank
} from '@/redux/slices/documentSlice';

const options = {
  attributes: {
    target: '_blank',
    rel: 'noopener noreferrer'
  },
  className: 'text-blue-600 underline'
};

function BankDocument({ activeOffer, setBankDocuments }) {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { id, offerId, integrationId, caseId, offerNumber, offerListId } = router.query;
  const [categoryClicked, setCategoryClicked] = useState(null);
  const [activeCategory, setActiveCategory] = useState({});
  const [loadingMap, setLoadingMap] = useState({});
  const [documents, setDocuments] = useState(null);
  const [bankloading, setBankdocLoading] = useState(false);
  const dispatch = useDispatch();

  const handleSelectCategory = (type) => {
    setActiveCategory((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const getBankDocumentsList = async (offerId) => {
    try {
      setBankdocLoading(true);
      let data = {
        integrationId: searchParams.get('integrationId'),
        caseId: searchParams.get('caseId'),
        offerListId: searchParams.get('offerListId'),
        offerNumber: searchParams.get('offerNumber'),
        offerId: activeOffer //searchParams.get('offerId') || activeOffer
      };

      let res = await fetchBankDocumentsList(params?.id, data);
      if (res && res.data?.success) {
        setDocuments(res?.data?.data?.bankDocumentList);
        setBankDocuments(res?.data?.data?.bankDocumentList);
        const values = Object.values(res?.data?.data?.bankDocumentList);

        const totalItems = values.reduce((acc, v) => acc + (v.data?.length || 0), 0);

        const totalApproved = values.reduce(
          (acc, v) => acc + (v.data?.filter((d) => d.status === true).length || 0),
          0
        );

        dispatch(
          setBankReqiredCount({
            confirmed: totalApproved,
            total: totalItems
          })
        );

        // toast.success('Bank Documents successfully fetched');

        return true;
      } else {
        toast.error(res?.data?.error?.message || 'Failed to get bank document list');
      }
    } catch (error) {
      toast.error(error?.message || 'An error occurred while updating document slot ');
    } finally {
      setBankdocLoading(false);
    }

    return false;
  };

  const handleCheckboxChange = async (ids, item) => {
    const key = `${item.code}_${item.bezugsObjektId}`;

    try {
      setLoadingMap((prev) => ({ ...prev, [key]: true }));

      const newStatus = !item.status;

      let res = await postBankDocumentsStatus(activeOffer, {
        code: item.code,
        // bezugsObjektId: item.bezugsObjektId,
        status: newStatus
      });

      if (res && res.data?.success) {
        setDocuments((prev) => {
          const updated = { ...prev };
          if (newStatus) {
            dispatch(incrementConfirmBank(1));
          } else {
            dispatch(decrementConfirmBank(1));
          }

          updated[ids].data = updated[ids].data.map((doc) =>
            doc.code === item.code ? { ...doc, status: newStatus } : doc
          );

          return updated;
        });
      } else {
        toast.error(res?.data?.error?.message || 'Failed to get update list');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMap((prev) => ({ ...prev, [key]: false }));
    }
  };

  useEffect(() => {
    if (activeOffer) {
      getBankDocumentsList(activeOffer);
    }
  }, [activeOffer]);

  useEffect(() => {
    if (documents && Object.keys(documents)) {
      Object.keys(documents).map((item) => {
        setActiveCategory((prev) => ({ ...prev, [item]: true }));
      });
    }
  }, []);

  useEffect(() => {
    if (documents) {
      const initialState = {};
      Object.keys(documents).forEach((key) => {
        initialState[key] = true;
      });
      setActiveCategory(initialState);
      setDocuments(documents);
    }
  }, [documents]);

  return (
    <Box>
    
      {documents &&
        Object.keys(documents) &&
        Object.keys(documents).length > 0 &&
        Object.keys(documents).map((ids, index) => {
          let staticLabel =
            documents[ids]?.type === 'firstApplicant' || documents[ids]?.type === 'secondApplicant'
              ? 'Persönliche Unterlagen zu'
              : documents[ids]?.type === 'object'
                ? 'Unterlagen zur Immobilie :'
                : 'Weitere Unterlagen';
          return (
            <>
              <Box
                className="bank_category"
                key={staticLabel}
                onClick={() =>
                  setActiveCategory((prev) => ({ ...prev, [ids]: !activeCategory[ids] }))
                }>
                <Stack direction={'row'} alignItems={'center'} gap={1}>
                  <Box>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={10}
                      height={10}
                      viewBox="0 0 24 24"
                      style={activeCategory[ids] ? { transform: 'rotate(90deg)' } : {}}>
                      <path
                        fill="rgb(189, 189, 189)"
                        d="M4.8 21.57L7.222 24L19.2 12L7.222 0L4.8 2.43L14.347 12z"></path>
                    </svg>
                  </Box>
                  <Box>
                    <Typography as="p" className="bank_cat_group">
                      {staticLabel}{' '}
                      {documents[ids]?.label !== 'Vorhaben' ? documents[ids]?.label : ''}
                    </Typography>
                  </Box>
                  <Box ml="auto">
                    <Typography as="p" className="category_text_count">
                      {documents[ids]?.data?.filter((d) => d.status).length || 0}/
                      {documents[ids]?.data &&
                        Array.isArray(documents[ids]?.data) &&
                        documents[ids]?.data.length}
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              <Collapse in={activeCategory[ids]}>
                <Stack direction={'column'} gap={2}>
                  {documents[ids]?.data &&
                    Array.isArray(documents[ids]?.data) &&
                    documents[ids]?.data.map((list, index) => {
                      const key = `${list.code}_${list.bezugsObjektId}`;
                      const isLoading = loadingMap[key];
                      return (
                        <Box
                          key={key}
                          className={!!list.status ? 'bank_cat_doc active' : 'bank_cat_doc'}>
                          <Box>
                            {isLoading ? (
                              <CircularProgress size={16} />
                            ) : (
                              <Checkbox
                                size="small"
                                checked={!!list.status}
                                onChange={() => handleCheckboxChange(ids, list)}
                                sx={{
                                  padding: '0px',
                                  color: '#bbb' // unchecked
                                }}
                              />
                            )}
                          </Box>
                          <Box>
                            <Typography
                              as="p"
                              className="bank_cat_title"
                              sx={{ hyphens: 'auto', wordBreak: 'break-all' }}>
                              <Linkify options={options}>{list?.text}</Linkify>
                            </Typography>
                          </Box>
                        </Box>
                      );
                    })}
                </Stack>
              </Collapse>
            </>
          );
        })}
    </Box>
  );
}

export default BankDocument;
