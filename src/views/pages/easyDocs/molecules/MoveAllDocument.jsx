import React, { useState } from 'react';
import { categories } from '@/data/catalog';
import { useDispatch, useSelector } from 'react-redux';
import { createEp2DocumentSlot, moveDocument } from '@/services/api';
import { useRouter } from 'next/router';
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import Image from 'next/image';
import { setFetchLoading } from '@/redux/slices/documentSlice';
import { toast } from 'react-toastify';

const MoveAllDocument = ({ activeDocumetSlot, close, customerDocumentList }) => {
  const [search, setSearch] = React.useState('');
  const [filteredCategories, setFilteredCategories] = React.useState(categories);
  const [tab, setTab] = useState('DOC');
  const [selectedDoc, setSelectedDoc] = React.useState(null);
  const [choosenDoc, setChoosenDoc] = React.useState(null);
  const [slotCategories, setSlotCategories] = React.useState(categories);
  const [moveInto, setMoveInto] = useState(null);
  const [moveToDetails, setMoveToDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { id } = router.query;
  const dispatch = useDispatch();
  const [showFirst, setShowFirst] = useState(true);
  const [documentToDrop, setDocumentToDrop] = useState(null);
  const [activeSingleDoc, setActiveSingleDoc] = useState(null);
  const documents = useSelector((state) => state.document.pageDocuments);
  const moveSlotDocument = async () => {
    if (!moveInto) {
      toast.error('Please select a document slot to move into');
      return;
    }
    try {
      // API call
      setLoading(true);

      let res;

      if (activeSingleDoc) {
        res = await moveDocument('page', {
          loanAppId: id,
          pageId: activeSingleDoc?.id,
          slotToMoveId: moveInto
        });
      } else {
        res = await moveDocument('slot', {
          loanAppId: id,
          slotMoveFromId: activeDocumetSlot?.id,
          slotToMoveId: moveInto
        });
      }

      if (res && res?.data?.success && !res?.data?.error) {
        setTimeout(() => {
          dispatch(setFetchLoading(true));
          toast.success('Document moved successfully');
          close();
        }, 3000);
      } else {
        toast.error(res?.data?.error?.message || 'Failed to move document');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 3000);
    }
  };

  const handleSingleSelection = (item) => {
    setActiveSingleDoc(item);
  };
  const clearSelction = () => setActiveSingleDoc(null);

  const handleCtaegorySelect = (c) => {
    let value = c;

    let sentData = {
      categoryId: value?.type,
      customerSlotGroupId: value?.id,
      preset: {
        id: selectedDoc?.id,
        name: selectedDoc?.name
      }
    };

    setDocumentToDrop(sentData);
  };

  const createNmoveSlotDocument = async () => {
    // debugger;
    try {
      setLoading(true);

      let res = await createEp2DocumentSlot(id, documentToDrop);

      if (res && res.data.success) {
        let resp;
        if (activeSingleDoc) {
          resp = await moveDocument('page', {
            loanAppId: id,
            pageId: activeSingleDoc?.id,
            slotToMoveId: res.data?.data?.id
          });
        } else {
          resp = await moveDocument('slot', {
            loanAppId: id,
            slotMoveFromId: activeDocumetSlot?.id,
            slotToMoveId: res.data?.data?.id
          });
        }

        if (resp && resp?.data?.success && !res?.data?.error) {
          setTimeout(() => {
            dispatch(setFetchLoading(true));
            toast.success('Document moved successfully');
            close();
          }, 3000);
        } else {
          toast.error(res?.data?.error?.message || 'Failed to move document');
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleTabChange = (t) => {
    setTab(t);
  };

  React.useEffect(() => {
    if (!search || search.length < 3) {
      setFilteredCategories(categories);
      return;
    }

    const lower = search.toLowerCase();

    const filtered = categories
      .map((cat) => {
        const matchedPresets = cat.presets.filter((item) =>
          item.name.toLowerCase().includes(lower)
        );

        if (matchedPresets.length > 0) {
          return {
            ...cat,
            presets: matchedPresets
          };
        }

        return null;
      })
      .filter(Boolean);

    setFilteredCategories(filtered);
  }, [search]);

  const slotSelectionHandler = (doc, type) => {
    setSelectedDoc({ ...doc, type });
  };

  const deSelectSlotHandler = () => {
    setSelectedDoc(null);
    setDocumentToDrop(null);
  };

  return (
    <>
      <Box className="move_document_modal">
        <Box className="left_panel">
          <Box className="left_header">
            <Typography as="p" className="title">
              Ausgewählte Dokumentseite
            </Typography>
            <Box className="active_slot">
              <svg
                width={16}
                height={16}
                viewBox="0 0 24 24"
                fill="none"
                stroke="#006B6E"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <Typography as="span" className="doc_title">
                {activeDocumetSlot?.name}
              </Typography>
            </Box>
          </Box>
          <Box className="left_body" sx={{ position: 'relative' }}>
            {activeSingleDoc && (
              <Button
                variant="outlined"
                size="small"
                sx={{ position: 'absolute', top: 0, right: 0, margin: '5px' }}
                onClick={clearSelction}>
                Clear selection
              </Button>
            )}

            <Stack direction={'row'} alignItems={'center'} gap={3} flexWrap={'wrap'} mt={8}>
              {documents &&
                Array.isArray(documents) &&
                documents.map((document, index) => {
                  // if (index > 5) return null;
                  // if (index === 5) {
                  //   return (
                  //     <Box key={document?.id}>
                  //       <Box
                  //         radius="sm"
                  //         style={{
                  //           width: '100%',
                  //           height: '6vw',
                  //           boxShadow: '0 0 22px 0 #bbb',
                  //           borderRadius: '4px',
                  //           display: 'flex',
                  //           flexDirection: 'column',
                  //           justifyContent: 'center',
                  //           alignItems: 'center'
                  //         }}>
                  //         <Stack direction={'row'} align={'center'}>
                  //           <Typography fontSize={'12px'} sx={{ width: '130px' }}>
                  //             <svg
                  //               xmlns="http://www.w3.org/2000/svg"
                  //               width={15}
                  //               height={15}
                  //               viewBox="0 0 24 24"
                  //               style={{ color: 'var(--mantine-color-brand-5)' }}>
                  //               <path
                  //                 fill="none"
                  //                 stroke="currentColor"
                  //                 strokeLinecap="round"
                  //                 strokeLinejoin="round"
                  //                 strokeWidth={2}
                  //                 d="M5 12h7m7 0h-7m0 0V5m0 7v7"></path>
                  //             </svg>{' '}
                  //             Mehr
                  //           </Typography>
                  //         </Stack>
                  //       </Box>
                  //     </Box>
                  //   );
                  // }
                  return (
                    <Box
                      key={document?.id}
                      sx={
                        activeSingleDoc && activeSingleDoc?._id === document?._id
                          ? { cursor: 'pointer', boxShadow: '0 0 6px 1px #1a83cb', scale: 1.1 }
                          : { cursor: 'pointer' }
                      }
                      onClick={() => handleSingleSelection(document)}>
                      <Image
                        fit="cover"
                        src={document?.mediaId?.url}
                        width={150}
                        height={150}
                        alt="page"
                        style={{
                          width: '100%',
                          height: '6vw',
                          boxShadow: '0 0 22px 0 #bbb',
                          borderRadius: '4px'
                        }}
                      />
                    </Box>
                  );
                })}
            </Stack>
          </Box>
        </Box>
        <Box className="right_panel">
          <Box className="right_header">
            <button
              className={tab === 'DOC' ? 'doc_list active' : 'doc_list'}
              onClick={() => handleTabChange('DOC')}>
              Dokumentenliste
            </button>
            <button
              className={tab === 'KAT' ? 'kat_list active' : 'kat_list'}
              onClick={() => handleTabChange('KAT')}>
              Katalog
            </button>
          </Box>
          <Box className="right_body">
            {/* // Dokumentenliste */}
            {tab === 'DOC' && (
              <Box>
                {customerDocumentList &&
                  customerDocumentList.map((slot) => {
                    // filter out activeDocumetSlot
                    const filteredDocs = (slot?.documentSlots || []).filter(
                      (doc) => doc?.id !== activeDocumetSlot?.id
                    );

                    // if no docs left, skip rendering this slot
                    if (filteredDocs.length === 0) return null;
                    return (
                      <Box key={slot?.id} mb={'sm'} style={{ marginRight: '10px' }}>
                        {slot?.documentSlots && slot?.documentSlots.length > 0 && (
                          <Typography as="p" variant="label2" mb={2}>
                            {slot?.name}
                          </Typography>
                        )}
                        {slot?.documentSlots &&
                          slot?.documentSlots.length > 0 &&
                          slot?.documentSlots.map((doc, index) => {
                            if (activeDocumetSlot?.id === doc?.id) return null;
                            return (
                              <Box
                                key={doc?.id}
                                className={
                                  moveInto === doc?.id ? 'active_slot active' : 'active_slot'
                                }
                                onClick={() => {
                                  setMoveInto(doc?.id);
                                }}>
                                <svg
                                  width={16}
                                  height={16}
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="#006B6E"
                                  strokeWidth={2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round">
                                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                                  <polyline points="14 2 14 8 20 8" />
                                </svg>
                                <Typography as="span" className="doc_title">
                                  {doc?.name}
                                </Typography>
                                {moveInto === doc?.id && (
                                  <Box ml="auto">
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width={25}
                                      height={25}
                                      viewBox="0 0 24 24">
                                      <path
                                        fill="#1a83cb"
                                        fillRule="evenodd"
                                        d="M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18m-.232-5.36l5-6l-1.536-1.28l-4.3 5.159l-2.225-2.226l-1.414 1.414l3 3l.774.774z"
                                        clipRule="evenodd"></path>
                                    </svg>
                                  </Box>
                                )}
                              </Box>
                            );
                          })}
                      </Box>
                    );
                  })}
              </Box>
            )}

            {tab === 'KAT' && (
              <>
                {selectedDoc ? (
                  <>
                    <div className="selected_doc">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#006B6E"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                      </svg>
                      <div style={{ flex: '1 1 0%' }}>
                        <div className="selected_slot">{selectedDoc?.name}</div>
                        <div className="cat">Kategorie: {selectedDoc?.type}</div>
                      </div>
                      <button
                        title="Zurück zur Auswahl"
                        className="cancel"
                        onClick={deSelectSlotHandler}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={15}
                          height={15}
                          viewBox="0 0 1024 1024">
                          <path
                            fill="currentColor"
                            d="M195.2 195.2a64 64 0 0 1 90.5 0L512 421.5l226.3-226.3a64 64 0 0 1 90.5 90.5L602.5 512l226.3 226.3a64 64 0 0 1-90.5 90.5L512 602.5L285.7 828.8a64 64 0 0 1-90.5-90.5L421.5 512L195.2 285.7a64 64 0 0 1 0-90.5"></path>
                        </svg>
                      </button>
                    </div>
                    <Typography as="p" className="question">
                      In welche Sektion erstellen und verschieben?
                    </Typography>

                    {customerDocumentList &&
                      customerDocumentList.map((cat, index) => {
                        let match = cat?.type === selectedDoc?.type;

                        if (!match) return null;
                        return (
                          <div
                            className={
                              documentToDrop && documentToDrop?.customerSlotGroupId === cat.id
                                ? 'cate_to_move active'
                                : 'cate_to_move'
                            }
                            key={`${cat?.name}_${index}`}
                            onClick={() => handleCtaegorySelect(cat)}>
                            {documentToDrop && documentToDrop?.customerSlotGroupId === cat.id ? (
                              <div className="active_radio">
                                <div className="dot"></div>
                              </div>
                            ) : (
                              <div className="radio"></div>
                            )}

                            <div style={{ flex: '1 1 0%' }}>
                              <Typography
                                as="p"
                                sx={{
                                  fontSize: '13px',
                                  fontWeight: 700,
                                  color: 'rgb(66, 66, 66)'
                                }}>
                                {cat?.name}
                              </Typography>
                              <Typography
                                as="p"
                                sx={{
                                  fontSize: '11px',
                                  color: 'rgb(158, 158, 158)',
                                  marginTop: '1px'
                                }}>
                                {cat?.type}
                              </Typography>
                            </div>
                          </div>
                        );
                      })}
                  </>
                ) : (
                  <>
                    <Box position={'relative'} marginBottom={'12px'}>
                      <Box className="icon_box">
                        <svg
                          width={13}
                          height={13}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#BDBDBD"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round">
                          <circle cx="11" cy="11" r="8" />
                          <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                      </Box>
                      <input
                        placeholder="Dokumenttyp suchen…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="cat_search_box"></input>
                    </Box>

                    {filteredCategories.map((category, index) => {
                      return (
                        <Box key={category?.type} sx={{ width: '100%', overflowX: 'hidden' }}>
                          <Typography as="p" className="category_text">
                            {category?.name}
                          </Typography>

                          {category?.presets.map((preset, index) => (
                            <>
                              <div
                                className="cat_slot"
                                key={preset?.name}
                                onClick={() => slotSelectionHandler(preset, category?.type)}>
                                <svg
                                  width={12}
                                  height={12}
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="#9E9E9E"
                                  strokeWidth={2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round">
                                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                                  <polyline points="14 2 14 8 20 8" />
                                </svg>
                                <span className="slot_title">{preset?.name}</span>
                                <svg
                                  width={12}
                                  height={12}
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="#BDBDBD"
                                  strokeWidth={2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round">
                                  <polyline points="9 18 15 12 9 6" />
                                </svg>
                              </div>
                            </>
                          ))}
                        </Box>
                      );
                    })}
                  </>
                )}
              </>
            )}
          </Box>
          <Box className="right_footer">
            <button className="btn_cancel" onClick={close}>
              Abbrechen
            </button>
            {tab === 'DOC' && (
              <button
                disabled={!moveInto || loading}
                className={!moveInto || loading ? 'btn_move disabled' : 'btn_move'}
                onClick={moveSlotDocument}>
                {activeSingleDoc && 'Einzeln'} Verschieben{' '}
                {loading && <CircularProgress size={15} />}
              </button>
            )}
            {tab === 'KAT' && (
              <button
                className={!documentToDrop || loading ? 'btn_move disabled' : 'btn_move'}
                disabled={!documentToDrop || loading}
                onClick={createNmoveSlotDocument}>
                Erstellen & {activeSingleDoc && 'Einzeln'} Verschieben{' '}
                {loading && <CircularProgress size={15} />}
              </button>
            )}
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default MoveAllDocument;
