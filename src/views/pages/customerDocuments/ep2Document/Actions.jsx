import React, { useEffect, useRef, useState } from 'react';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { RichTextEditor as MantineRichTextEditor } from '@mantine/tiptap';
import Styles from '@/styles/pages/main.module.css';
import { useDisclosure } from '@mantine/hooks';
import { categories } from '@/data/catalog';
import styles from '@/styles/pages/main.module.css';
import classes from '@/styles/components/manTineTab.module.css';
import configs from '@/configs/config';
import {
  Box,
  Button,
  Flex,
  Input,
  Progress,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
  Modal,
  Grid,
  Image,
  Transition,
  Switch,
  CloseButton,
  Menu,
  Radio,
  Tabs
} from '@mantine/core';
import {
  createEp2DocumentSlot,
  deleteSlotDocumentAttachment,
  editDocumentSlot,
  moveDocument,
  uploadActionFile
} from '@/services/api';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { setFetchLoading } from '@/redux/slices/documentSlice';
import { CircularProgress, Typography } from '@mui/material';
import Slot from '@/views/components/atom/Slot';
import { useRouter } from 'next/router';
import ArrowTransfer from '@/views/components/atom/ArrowTransfer';
import { Icon } from '@iconify/react';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
// import Image from 'next/image';
const Actions = ({ activeDocumetSlot, slotCategories, activeDocument, moveSinglePageBtnRef }) => {
  const [actionLoading, setActionLoading] = useState(false);
  const [additionInfo, setAdditionalInfo] = useState(false);
  const [additionInfoCount, setAdditionalInfoCount] = useState(0);
  const [opened, { open, close }] = useDisclosure(false);
  const [openedSingle, { open: openSingle, close: closeSingle }] = useDisclosure(false);
  const [additionInfoValue, setAdditionalInfoValue] = useState(
    activeDocumetSlot?.documentSlot?.remark || ''
  );
  const [action, setAction] = useState(false);
  const [actionValue, setActionValue] = useState('');
  const [rejectionRemark, setRejectionRemark] = useState('');
  const dispatch = useDispatch();
  const documents = useSelector((state) => state.document.pageDocuments);
  useEffect(() => {
    setAdditionalInfoValue(activeDocumetSlot?.documentSlot?.remark);
  }, [activeDocumetSlot]);

  const additionalInfoEditHandler = () => {
    setAdditionalInfo((prev) => !prev);
    if (additionInfoValue) {
      setAdditionalInfoCount(additionInfoValue.length);
    }
  };
  const additionalInfoEditHandlerClose = () => {
    setAdditionalInfo(false);
    setAdditionalInfoCount(0);
    setAdditionalInfoValue(activeDocumetSlot?.documentSlot?.remark || '');
  };
  const additionalInfoEditHandlerDone = () => {
    setAdditionalInfo(false);
    setAdditionalInfoCount(0);
    if (additionInfoValue) {
      updateSlotDocument({
        remark: additionInfoValue
      });
    }
  };

  const documentSlotStatusHandler = (status) => {
    if (actionLoading) return;
    if (
      activeDocumetSlot?.documentSlot?.documentPages &&
      Array.isArray(activeDocumetSlot?.documentSlot?.documentPages) &&
      activeDocumetSlot?.documentSlot?.documentPages.length > 0 &&
      status === 'APPROVED'
    ) {
      updateSlotDocument({ status, reason: rejectionRemark });
    } else {
      if (status === 'REJECTED') {
        updateSlotDocument({ status, reason: rejectionRemark });
      }
    }
  };

  const updateSlotDocument = async (data) => {
    try {
      setActionLoading(true);
      let res = await editDocumentSlot(activeDocumetSlot?.documentSlot?.id, data);

      if (res && res?.data?.success && !res?.data?.error) {
        setAdditionalInfoValue(data?.remark);
        dispatch(setFetchLoading(true));
        toast.success('Updated successfully');
      } else {
        toast.error(res?.data?.error?.message || 'Failed to fetch catalog');
      }
    } catch (error) {
      toast.error(error?.message || error);
    } finally {
      setActionLoading(false);
    }
  };

  const actionHanlder = () => {
    setAction((prev) => !prev);
  };

  if (!activeDocumetSlot) return null;

  return (
    <>
      <div className={Styles.metaData_section}>
        <div className={Styles.document_information}>
          <Title order={5}>{activeDocumetSlot?.documentSlot?.name}</Title>
          {!additionInfo ? (
            <Flex direction="row" align="center" gap={'md'}>
              <Text size="xs">{additionInfoValue || 'Zusatzbezeichnung'}</Text>
              <div>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={12}
                  height={12}
                  viewBox="0 0 24 24"
                  style={{ cursor: 'pointer' }}
                  onClick={additionalInfoEditHandler}>
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    d="M14.757 2.621a4.682 4.682 0 0 1 6.622 6.622l-9.486 9.486c-.542.542-.86.86-1.216 1.137q-.628.492-1.35.835c-.406.193-.834.336-1.56.578l-3.332 1.11l-.802.268a1.81 1.81 0 0 1-2.29-2.29l1.378-4.133c.242-.727.385-1.155.578-1.562q.344-.72.835-1.35c.276-.354.595-.673 1.137-1.215zM4.4 20.821l2.841-.948c.791-.264 1.127-.377 1.44-.526q.572-.274 1.073-.663c.273-.214.525-.463 1.115-1.053l7.57-7.57a7.36 7.36 0 0 1-2.757-1.744A7.36 7.36 0 0 1 13.94 5.56l-7.57 7.57c-.59.589-.84.84-1.053 1.114q-.39.5-.663 1.073c-.149.313-.262.649-.526 1.44L3.18 19.6zM15.155 4.343c.035.175.092.413.189.69a5.86 5.86 0 0 0 1.4 2.222a5.86 5.86 0 0 0 2.221 1.4c.278.097.516.154.691.189l.662-.662a3.182 3.182 0 0 0-4.5-4.5z"
                    clipRule="evenodd"></path>
                </svg>
              </div>
            </Flex>
          ) : (
            <Flex direction={'row'} align={'center'} gap={5}>
              <Flex direction={'column'} align={'end'}>
                <div>
                  <TextInput
                    placeholder="Zusatzbezeichnung"
                    value={additionInfoValue}
                    onChange={(e) => {
                      const value = e.target.value;
                      const charCount = value.length;

                      if (charCount <= 50) {
                        setAdditionalInfoValue(value);
                        setAdditionalInfoCount(charCount);
                      }
                    }}
                    styles={{
                      borderTop: 'unset !important',
                      borderLeft: 'unset !important',
                      borderRight: 'unset !important',
                      borderRadius: 'unset !important'
                    }}
                  />
                </div>
                <div>
                  <Text size="xs">{additionInfoCount}/50</Text>
                </div>
              </Flex>
              <Flex direction={'row'} align={'center'}>
                <Button variant="transparent" p={0} onClick={additionalInfoEditHandlerClose}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={22}
                    height={22}
                    viewBox="0 0 24 24">
                    <path
                      fill="#fe5f55"
                      fillRule="evenodd"
                      d="M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0M7.293 16.707a1 1 0 0 1 0-1.414L10.586 12L7.293 8.707a1 1 0 0 1 1.414-1.414L12 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414L13.414 12l3.293 3.293a1 1 0 0 1-1.414 1.414L12 13.414l-3.293 3.293a1 1 0 0 1-1.414 0"
                      clipRule="evenodd"></path>
                  </svg>
                </Button>
                <Button variant="transparent" p={0} onClick={additionalInfoEditHandlerDone}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={20}
                    height={20}
                    viewBox="0 0 24 24">
                    <path
                      fill="#06d6a0"
                      d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10s10-4.5 10-10S17.5 2 12 2m-2 15l-5-5l1.41-1.41L10 14.17l7.59-7.59L19 8z"></path>
                  </svg>
                </Button>
              </Flex>
            </Flex>
          )}
        </div>
        <div style={{ marginTop: '1rem' }}>
          <Title order={6}>Aktionen</Title>

          <Flex direction={'column'}>
            <Flex
              direction={'row'}
              gap="5px"
              align="center"
              style={
                activeDocumetSlot?.documentSlot?.documentPages &&
                Array.isArray(activeDocumetSlot?.documentSlot?.documentPages) &&
                activeDocumetSlot?.documentSlot?.documentPages.length > 0
                  ? { cursor: 'pointer' }
                  : { cursor: 'not-allowed' }
              }
              onClick={() => documentSlotStatusHandler('APPROVED')}>
              <div>
                <Button variant="transparent" p={0}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24">
                    <path
                      fill="#06d6a0"
                      d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10s10-4.5 10-10S17.5 2 12 2m-2 15l-5-5l1.41-1.41L10 14.17l7.59-7.59L19 8z"></path>
                  </svg>
                </Button>
              </div>
              <div>
                <Text size="sm">Als erledigt markieren</Text>
              </div>
            </Flex>
            <Flex
              direction={'row'}
              gap="5px"
              align="center"
              style={{ cursor: 'pointer' }}
              onClick={actionHanlder}>
              <div>
                <Button variant="transparent" p={0}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={20}
                    height={20}
                    viewBox="0 0 24 24">
                    <path
                      fill="#fe5f55"
                      fillRule="evenodd"
                      d="M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0M7.293 16.707a1 1 0 0 1 0-1.414L10.586 12L7.293 8.707a1 1 0 0 1 1.414-1.414L12 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414L13.414 12l3.293 3.293a1 1 0 0 1-1.414 1.414L12 13.414l-3.293 3.293a1 1 0 0 1-1.414 0"
                      clipRule="evenodd"></path>
                  </svg>
                </Button>
              </div>
              <div>
                <Text size="sm">Als fehlerhaft markieren</Text>
              </div>
            </Flex>
          </Flex>

          {action || actionValue ? (
            <div>
              <Textarea
                resize="vertical"
                size="xs"
                minRows={5}
                value={rejectionRemark}
                onChange={(e) => setRejectionRemark(e.target.value)}
                placeholder="Nachricht für den Kunden"></Textarea>
              <Button
                disabled={actionLoading}
                fullWidth
                size="xs"
                mt="sm"
                onClick={() => documentSlotStatusHandler('REJECTED')}>
                Senden {actionLoading && <CircularProgress size={18} sx={{ marginLeft: '18px' }} />}
              </Button>
            </div>
          ) : null}
        </div>
        <Box my={4}>
          <Flex direction="row" align="center" gap={6}>
            {activeDocumetSlot &&
              activeDocumetSlot?.documentSlot?.documentPages &&
              Array.isArray(activeDocumetSlot?.documentSlot?.documentPages) &&
              activeDocumetSlot?.documentSlot?.documentPages.length > 0 && (
                <Button variant="outline" onClick={open}>
                  Alle verschieben
                </Button>
              )}
            {activeDocument && (
              <Button variant="outline" onClick={openSingle}>
                verschieben
              </Button>
            )}
          </Flex>
        </Box>
        <div>
          <ActionInformation activeDocumetSlot={activeDocumetSlot} />
        </div>
      </div>

      <Modal
        opened={opened}
        onClose={close}
        withCloseButton={false}
        centered
        size={'70%'}
        zIndex={99999}
        style={{ overFlowX: 'hidden' }}>
        <Flex direction="row" justify="space-between" align="center" mb="md">
          <Title order={4}>Dokument verschieben</Title>
          <Button variant="transparent" p={0} onClick={close}>
            <svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="m12 13.4l-4.9 4.9q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7l4.9-4.9l-4.9-4.9q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.9 4.9l4.9-4.9q.275-.275.7-.275t.7.275t.275.7t-.275.7L13.4 12l4.9 4.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275z"></path>
            </svg>
          </Button>
        </Flex>

        <MoveAllDocument
          slotCategories={slotCategories}
          activeDocumetSlot={activeDocumetSlot}
          activeDocumentPage={activeDocument}
          close={close}
          documents={documents}
        />
      </Modal>

      <Modal
        ref={moveSinglePageBtnRef}
        opened={openedSingle}
        onClose={closeSingle}
        withCloseButton={false}
        centered
        size={'70%'}
        zIndex={99999}
        style={{ overFlowX: 'hidden' }}>
        <Flex direction="row" justify="space-between" align="center" mb="md">
          <Title order={4}>Dokument verschieben</Title>
          <Button variant="transparent" p={0} onClick={closeSingle}>
            <svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="m12 13.4l-4.9 4.9q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7l4.9-4.9l-4.9-4.9q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.9 4.9l4.9-4.9q.275-.275.7-.275t.7.275t.275.7t-.275.7L13.4 12l4.9 4.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275z"></path>
            </svg>
          </Button>
        </Flex>

        <MoveSingleDocument
          slotCategories={slotCategories}
          activeDocumetSlot={activeDocumetSlot}
          activeDocumentPage={activeDocument}
          close={closeSingle}
        />
      </Modal>
    </>
  );
};

export default Actions;

const ActionInformation = ({ activeDocumetSlot }) => {
  const [loading, setLoading] = useState(false);
  const [noteAction, setNoteAction] = useState({
    customerNote: false,
    bankNote: false,
    internalNote: false,
    attachment: false
  });
  useEffect(() => {
    setNoteActionValue((prev) => ({
      ...prev,
      customerNote: activeDocumetSlot?.documentSlot?.clientInformation
    }));
    setNoteActionValue((prev) => ({
      ...prev,
      bankNote: activeDocumetSlot?.documentSlot?.externalNote
    }));
    setNoteActionValue((prev) => ({
      ...prev,
      internalNote: activeDocumetSlot?.documentSlot?.internalNote
    }));
  }, []);
  const [noteActionValue, setNoteActionValue] = useState({
    customerNote: '',
    bankNote: '',
    internalNote: '',
    attachment: ''
  });

  const updateSlotDocument = async (data) => {
    try {
      setLoading(true);
      let res = await editDocumentSlot(activeDocumetSlot?.documentSlot?.id, data); // TODO: dynamic companyid from user logging details

      if (res && res?.data?.success && !res?.data?.error) {
        toast.success('Updated successfully');
      } else {
        toast.error(res?.data?.error?.message || 'Failed to fetch catalog');
      }
    } catch (error) {
      toast.error(error?.message || error);
    } finally {
      setLoading(false);

      setNoteAction((prev) => ({ ...prev, customerNote: false }));

      setNoteAction((prev) => ({ ...prev, bankNote: false }));

      setNoteAction((prev) => ({ ...prev, internalNote: false }));
    }
  };

  const customerHandle = () => {
    let data = {
      clientInformation: noteActionValue?.customerNote
    };
    updateSlotDocument(data);
  };
  const bankNoteHandle = () => {
    // debugger;
    let data = {
      externalNote: noteActionValue?.bankNote
    };
    updateSlotDocument(data);
  };
  const internalNoteHandle = () => {
    let data = {
      internalNote: noteActionValue?.internalNote
    };
    updateSlotDocument(data);
  };

  return (
    <Box mt={'lg'}>
      <Title order={6} mb={'lg'}>
        Informationen
      </Title>
      <Flex direction={'column'} justify={'start'} align={'start'}>
        {!noteAction?.customerNote && (
          <Button
            variant="transparent"
            c={'var(--mantine-color-grey-8)'}
            fw={400}
            p={0}
            onClick={() => setNoteAction((prev) => ({ ...prev, customerNote: true }))}>
            + Notiz für den Kunden hinzufügen
          </Button>
        )}
        {!noteAction?.bankNote && (
          <Button
            variant="transparent"
            c={'var(--mantine-color-grey-8)'}
            fw={400}
            p={0}
            onClick={() => setNoteAction((prev) => ({ ...prev, bankNote: true }))}>
            + Notiz für die Bank hinzufügen
          </Button>
        )}
        {!noteAction?.internalNote && (
          <Button
            variant="transparent"
            c={'var(--mantine-color-grey-8)'}
            fw={400}
            p={0}
            onClick={() => setNoteAction((prev) => ({ ...prev, internalNote: true }))}>
            + Interne Notiz hinzufügen
          </Button>
        )}
        {!noteAction?.attachment && (
          <Button
            variant="transparent"
            c={'var(--mantine-color-grey-8)'}
            fw={400}
            p={0}
            onClick={() => setNoteAction((prev) => ({ ...prev, attachment: true }))}>
            + Anhang hinzufügen
          </Button>
        )}
      </Flex>

      <Box mt={'lg'}>
        {noteAction?.customerNote && (
          <Box mb={'xl'}>
            <CloseNotesAction
              title="Notiz für den Kunden"
              handler={() => setNoteAction((prev) => ({ ...prev, customerNote: false }))}
            />

            <RitchEditor
              value={noteActionValue?.customerNote}
              onChange={(e) => setNoteActionValue((prev) => ({ ...prev, customerNote: e }))}
            />
            <Button mt={'sm'} onClick={customerHandle} disabled={loading}>
              Speichern
            </Button>
          </Box>
        )}
        {noteAction?.bankNote && (
          <Box mb={'xl'}>
            <CloseNotesAction
              title="Notiz für die Bank"
              handler={() => setNoteAction((prev) => ({ ...prev, bankNote: false }))}
            />
            <Textarea
              minRows={6}
              maxRows={10}
              resize="vertical"
              placeholder="Notiz für die Bank"
              value={noteActionValue?.bankNote}
              onChange={(e) => {
                setNoteActionValue((prev) => ({
                  ...prev,
                  bankNote: e.target.value
                }));
              }}
              onBlur={bankNoteHandle}></Textarea>
          </Box>
        )}
        {noteAction?.internalNote && (
          <Box mb={'xl'}>
            <CloseNotesAction
              title="Interne Notiz"
              handler={() => setNoteAction((prev) => ({ ...prev, internalNote: false }))}
            />
            <Textarea
              minRows={6}
              maxRows={10}
              resize="vertical"
              placeholder="Interne Notiz"
              value={noteActionValue?.internalNote}
              onChange={(e) => {
                setNoteActionValue((prev) => ({
                  ...prev,
                  internalNote: e.target.value
                }));
              }}
              onBlur={internalNoteHandle}></Textarea>
          </Box>
        )}
        {noteAction?.attachment && (
          <Box mb={'xl'}>
            <CloseNotesAction
              title="Anhang"
              handler={() => setNoteAction((prev) => ({ ...prev, attachment: false }))}
            />
            <Attachment activeDocumetSlot={activeDocumetSlot} />
          </Box>
        )}
      </Box>
    </Box>
  );
};

const CloseNotesAction = ({ title, handler }) => {
  return (
    <Flex direction={'row'} justify={'space-between'} align={'center'} mb={'sm'}>
      <Title order={5}>{title}</Title>
      <div>
        <Button variant="transparent" p={0} onClick={handler}>
          <svg xmlns="http://www.w3.org/2000/svg" width={22} height={22} viewBox="0 0 24 24">
            <path
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="m7 7l10 10M7 17L17 7"></path>
          </svg>
        </Button>
      </div>
    </Flex>
  );
};

const RitchEditor = ({ value, onChange }) => {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    }
  });
  return (
    <MantineRichTextEditor editor={editor}>
      <MantineRichTextEditor.Toolbar>
        <MantineRichTextEditor.ControlsGroup>
          <MantineRichTextEditor.Bold />
          <MantineRichTextEditor.Italic />
          <MantineRichTextEditor.Underline />
          <MantineRichTextEditor.Link />
        </MantineRichTextEditor.ControlsGroup>
      </MantineRichTextEditor.Toolbar>

      <MantineRichTextEditor.Content />
    </MantineRichTextEditor>
  );
  // return (<></>)
};

const Attachment = ({ activeDocumetSlot }) => {
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const fileRef = useRef(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (activeDocumetSlot?.documentSlot?.attachment) {
      setFile({
        type: activeDocumetSlot?.documentSlot?.attachment?.fileType,
        name: activeDocumetSlot?.documentSlot?.attachment?.name
      });
    }
  }, [activeDocumetSlot]);

  const fileChangeHandler = (e) => {
    // fileRef.current = null;
    const files = e.target.files; // ✅ Correct
    if (files && files.length > 0) {
      const file = files[0]; // first selected file
      setFile(file);
      if (file?.type !== 'image/png' && file?.type !== 'image/jpeg' && file?.type !== 'image/jpg') {
        toast.error('Incorrect file type(accepts PNG,JPEG,JPG)');
        return false;
      }
      if (file?.size > configs.maxFileSizeInKB) {
        toast.error('File size is too large. max size 25MB');
        return false;
      }

      updateSlotDocument(file);
    }
  };

  const updateSlotDocument = async (formData) => {
    try {
      setLoading(true);
      let key = `media/${user?.roleData?.companyId}/cases/${id}/document/${Date.now().toString()}`;
      let contentType = formData?.type;
      let type = 'BANK_DOCUMENT';

      let resUrl = await generateSignedUrl({
        key,
        contentType,
        type
      });

      if (resUrl && resUrl.success && resUrl?.data) {
        let upload = await uploadViaSignedUrl({
          file: formData,
          contentType: contentType,
          url: resUrl?.data?.signedUrl
        });

        if (upload && upload?.status === 200) {
          let res = await uploadActionFile(activeDocumetSlot?.documentSlot?.id, {
            name: formData.name,
            path: key,
            fileSize: formData.size,
            fileType: formData?.type
          });
          if (res && res?.data?.success) {
            toast.success('Updated successfully');
          } else {
            toast.error('Failed to save media');
          }
        } else {
          toast.error('Failed to upload document');
        }
      } else {
        toast.error('Failed to get aws signed URL');
      }
    } catch (error) {
      toast.error(error?.message || error);
    } finally {
      setLoading(false);
    }
  };

  const deleteAttachment = async () => {
    try {
      setLoading(true);
      let res = await deleteSlotDocumentAttachment(
        activeDocumetSlot?.documentSlot?.id,
        (percent) => {
          setUploadProgress(percent);
        }
      ); // TODO: dynamic companyid from user logging details

      if (res && res?.data?.success && !res?.data?.error) {
        setFile(null);
        toast.success('Deleted successfully');
      } else {
        toast.error(res?.data?.error?.message || 'Failed to delete attachment');
      }
    } catch (error) {
      toast.error(error?.message || error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={Styles.side_attachment}>
      <Flex
        direction="column"
        gap="1rem"
        justify={'center'}
        align={'center'}
        className={Styles.upload_block}>
        <div>
          {file && (
            <Stack
              direction="column"
              style={{
                background: '#f7f7f7',
                borderRadius: '8px',
                padding: '5px 10px',
                marginBottom: '12px'
              }}>
              <div>
                <Stack style={{ flexDirection: 'row' }} align="center">
                  <div>
                    {file && !loading && uploadProgress === 100 && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={20}
                        height={20}
                        viewBox="0 0 24 24">
                        <path
                          fill="#52c45a"
                          fillRule="evenodd"
                          d="M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18m-.232-5.36l5-6l-1.536-1.28l-4.3 5.159l-2.225-2.226l-1.414 1.414l3 3l.774.774z"
                          clipRule="evenodd"></path>
                      </svg>
                    )}
                  </div>
                  <div>
                    {['image/png', 'image/jpg', 'image/jpeg'].includes(file?.type) ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={18}
                        height={18}
                        viewBox="0 0 24 24">
                        <path
                          fill="currentColor"
                          d="M19.999 4h-16c-1.103 0-2 .897-2 2v12c0 1.103.897 2 2 2h16c1.103 0 2-.897 2-2V6c0-1.103-.897-2-2-2m-13.5 3a1.5 1.5 0 1 1 0 3a1.5 1.5 0 0 1 0-3m5.5 10h-7l4-5l1.5 2l3-4l5.5 7z"></path>
                      </svg>
                    ) : file?.type === 'application/pdf' ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={18}
                        height={18}
                        viewBox="0 0 15 15">
                        <path
                          fill="currentColor"
                          d="M3.5 8H3V7h.5a.5.5 0 0 1 0 1M7 10V7h.5a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5z"></path>
                        <path
                          fill="currentColor"
                          fillRule="evenodd"
                          d="M1 1.5A1.5 1.5 0 0 1 2.5 0h8.207L14 3.293V13.5a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 1 13.5zM3.5 6H2v5h1V9h.5a1.5 1.5 0 1 0 0-3m4 0H6v5h1.5A1.5 1.5 0 0 0 9 9.5v-2A1.5 1.5 0 0 0 7.5 6m2.5 5V6h3v1h-2v1h1v1h-1v2z"
                          clipRule="evenodd"></path>
                      </svg>
                    ) : null}
                  </div>
                  <div>
                    <Text size="sm">{file?.name}</Text>
                  </div>
                  <div>
                    <Button variant="transparent" onClick={deleteAttachment}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={24}
                        height={24}
                        viewBox="0 0 24 24">
                        <g className="trash-outline">
                          <g
                            fill="currentColor"
                            fillRule="evenodd"
                            className="Vector"
                            clipRule="evenodd">
                            <path d="M4.917 6.003a1 1 0 0 1 1.08.914l.849 10.248A2 2 0 0 0 8.839 19h6.322a2 2 0 0 0 1.993-1.835l.85-10.248a1 1 0 0 1 1.993.166l-.85 10.247A4 4 0 0 1 15.162 21H8.84a4 4 0 0 1-3.987-3.67l-.85-10.247a1 1 0 0 1 .914-1.08"></path>
                            <path d="M3 7a1 1 0 0 1 1-1h16a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1m7 2a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0v-6a1 1 0 0 1 1-1m4 0a1 1 0 0 1 1 1v4a1 1 0 1 1-2 0v-4a1 1 0 0 1 1-1"></path>
                            <path d="M10.441 5a1 1 0 0 0-.948.684l-.544 1.632a1 1 0 1 1-1.898-.632l.544-1.633A3 3 0 0 1 10.441 3h3.117a3 3 0 0 1 2.846 2.051l.545 1.633a1 1 0 0 1-1.898.632l-.544-1.632A1 1 0 0 0 13.56 5h-3.117Z"></path>
                          </g>
                        </g>
                      </svg>
                    </Button>
                  </div>
                </Stack>
              </div>
              <div>
                {file && loading && (
                  <Progress radius="xs" size="lg" value={uploadProgress} striped animated />
                )}
              </div>
            </Stack>
          )}
          <label htmlFor="side_upload-file">
            <div className={Styles.upload_btn}>
              <Text size="sm" c="#fff">
                8789147475-sani---2050 - 240 Datei hochladen
              </Text>
            </div>
            <input
              type="file"
              id="side_upload-file"
              style={{ display: 'none' }}
              ref={fileRef}
              onChange={fileChangeHandler}
            />
          </label>
        </div>
        <div>
          <Text size="sm" style={{ textAlign: 'center' }}>
            Ziehen Sie Ihre Dateien in das Fenster, um diese hochzuladen - pdf/png/jpg - maximal
            500MB
          </Text>
        </div>
      </Flex>
    </div>
  );
};

const MoveAllDocument = ({
  slotCategories,
  activeDocumetSlot,
  activeDocumentPage,
  close,
  documents
}) => {
  const [checked, setChecked] = useState(false);
  const [selectedDoc, setSelectedDoc] = React.useState(null);
  const [choosenDoc, setChoosenDoc] = React.useState(null);

  const [moveInto, setMoveInto] = useState(null);
  const [moveToDetails, setMoveToDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { id } = router.query;
  const dispatch = useDispatch();
  const [showFirst, setShowFirst] = useState(true);
  const [documentToDrop, setDocumentToDrop] = useState({});
  const moveSlotDocument = async () => {
    if (!moveInto) {
      toast.error('Please select a document slot to move into');
      return;
    }
    try {
      // API call
      setLoading(true);

      let res = await moveDocument('slot', {
        loanAppId: id,
        slotMoveFromId: activeDocumetSlot?.documentSlot?.id,
        slotToMoveId: moveInto
      });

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

  const handleCtaegorySelect = (e) => {
    let value = JSON.parse(e.target.value);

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
        let resp = await moveDocument('slot', {
          loanAppId: id,
          slotMoveFromId: activeDocumetSlot?.documentSlot?.id,
          slotToMoveId: res.data?.data?.id
        });
        5;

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

  const handleTabChange = (e) => {
    setChecked(e === 'true');
  };

  return (
    <>
      {console.log(selectedDoc, choosenDoc, documentToDrop)}
      <Grid gutter={{ base: 5, xs: 'md', md: 'xl', xl: 50 }} style={{ overflow: 'hidden' }}>
        <Grid.Col span={5}>
          <Text fs={'sm'} fw={500}>
            Ausgewähltes Dokument
          </Text>
          <hr />
          <Box
            mt={'md'}
            mb={'lg'}
            style={{
              border: '2px solid var(--mantine-color-success-5)',
              borderRadius: '8px'
            }}>
            <Slot name={activeDocumetSlot?.documentSlot?.name} />
          </Box>
          <Grid gutter={{ base: 5, xs: 'md', md: 'xl', xl: 50 }} m={'sm'}>
            {documents &&
              Array.isArray(documents) &&
              documents.map((document, index) => {
                if (index > 5) return null;
                if (index === 5) {
                  return (
                    <Grid.Col span={4} key={document?.id}>
                      <Box
                        radius="sm"
                        style={{
                          width: '100%',
                          height: '6vw',
                          boxShadow: '0 0 22px 0 #bbb',
                          borderRadius: '4px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          alignItems: 'center'
                        }}>
                        <Flex direction={'row'} align={'center'}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={15}
                            height={15}
                            viewBox="0 0 24 24"
                            style={{ color: 'var(--mantine-color-brand-5)' }}>
                            <path
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 12h7m7 0h-7m0 0V5m0 7v7"></path>
                          </svg>{' '}
                          <Text size="sm" c={'var(--mantine-color-brand-5)'}>
                            More
                          </Text>
                        </Flex>
                      </Box>
                    </Grid.Col>
                  );
                }
                return (
                  <Grid.Col span={4} key={document?.id}>
                    <Image
                      radius={'sm'}
                      fit="cover"
                      src={document?.mediaId?.url}
                      width={150}
                      height={150}
                      alt="page"
                      style={{ width: '100%', height: '6vw', boxShadow: '0 0 22px 0 #bbb' }}
                    />
                  </Grid.Col>
                );
              })}
          </Grid>
        </Grid.Col>
        <Grid.Col span={2} p={0} style={{ alignSelf: 'center' }}>
          {loading && (
            <div
              style={{
                marginTop: '-120px'
              }}>
              <ArrowTransfer color="#60a5fa" speed="1.6s" arrowWidth={70} />
            </div>
          )}
        </Grid.Col>
        <Grid.Col span={5}>
          <Flex direction={'row'} justify={'space-between'} align={'center'}>
            <Box>
              <Tabs
                variant="unstyled"
                value={checked.toString()}
                classNames={classes}
                onChange={handleTabChange}>
                <Tabs.List grow>
                  <Tabs.Tab value={'false'}>Dokumentenliste</Tabs.Tab>
                  <Tabs.Tab value={'true'}>Katalog</Tabs.Tab>
                </Tabs.List>
              </Tabs>
            </Box>
            <div>
              {moveInto && (
                <Button
                  variant="default"
                  size="xs"
                  onClick={() => {
                    setShowFirst(true);
                    setMoveInto(null);
                  }}>
                  Back
                </Button>
              )}
            </div>
          </Flex>
          <hr />
          {/* First div */}
          <div style={{ position: 'relative', height: '45dvh' }}>
            {checked ? (
              <>
                {selectedDoc ? (
                  <>
                    <Flex direction={'row'} justify={'space-between'} align={'center'}>
                      <Slot name={selectedDoc?.name} cursor={'default'} />

                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => {
                          setSelectedDoc(null);
                          setDocumentToDrop({});
                        }}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={16}
                          height={16}
                          viewBox="0 0 24 24">
                          <path
                            fill="currentColor"
                            d="M19 11H7.14l3.63-4.36a1 1 0 1 0-1.54-1.28l-5 6a1 1 0 0 0-.09.15c0 .05 0 .08-.07.13A1 1 0 0 0 4 12a1 1 0 0 0 .07.36c0 .05 0 .08.07.13a1 1 0 0 0 .09.15l5 6A1 1 0 0 0 10 19a1 1 0 0 0 .64-.23a1 1 0 0 0 .13-1.41L7.14 13H19a1 1 0 0 0 0-2"></path>
                        </svg>
                      </Button>
                    </Flex>
                    <Box style={{ marginBlock: '1rem' }}>
                      <Stack>
                        {slotCategories &&
                          slotCategories.map((cat, index) => {
                            let match = cat?.type === selectedDoc?.type;

                            if (!match) return null;
                            return (
                              <Radio
                                name="acr"
                                value={JSON.stringify(cat)}
                                label={cat?.name}
                                key={cat?.name}
                                onChange={handleCtaegorySelect}
                              />
                            );
                          })}
                      </Stack>
                    </Box>
                  </>
                ) : (
                  <Katalog
                    categories={categories}
                    setSelectedDoc={setSelectedDoc}
                    choosenDoc={choosenDoc}
                    setChoosenDoc={setChoosenDoc}
                  />
                )}
              </>
            ) : (
              <>
                <Transition
                  mounted={showFirst}
                  transition="scale"
                  duration={400}
                  timingFunction="ease">
                  {(styles) => (
                    <Box
                      mt={'md'}
                      mb={'lg'}
                      style={{
                        ...styles,
                        height: '45dvh',
                        overflowY: 'auto',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%'
                      }}>
                      {slotCategories &&
                        slotCategories.map((slot) => {
                          // filter out activeDocumetSlot
                          const filteredDocs = (slot?.documentSlots || []).filter(
                            (doc) => doc?.id !== activeDocumetSlot?.id
                          );

                          // if no docs left, skip rendering this slot
                          if (filteredDocs.length === 0) return null;
                          return (
                            <Box key={slot?.id} mb={'sm'} style={{ marginRight: '10px' }}>
                              {slot?.documentSlots && slot?.documentSlots.length > 0 && (
                                <Text fs={'sm'} fw={500}>
                                  {slot?.name}
                                </Text>
                              )}
                              {slot?.documentSlots &&
                                slot?.documentSlots.length > 0 &&
                                slot?.documentSlots.map((doc, index) => {
                                  if (activeDocumetSlot?.id === doc?.id) return null;
                                  return (
                                    <Box
                                      key={doc?.id}
                                      mt={'sm'}
                                      style={{
                                        cursor: 'pointer',
                                        border:
                                          moveInto === doc?.id
                                            ? '2px solid var(--mantine-color-brand-5) '
                                            : 'none',
                                        borderRadius: '8px',
                                        cursor: 'pointer'
                                      }}
                                      onClick={() => {
                                        setMoveInto(doc?.id);
                                        setMoveToDetails({
                                          categoryName: slot?.name,
                                          slotName: doc?.name
                                        });
                                        setShowFirst(false);
                                      }}>
                                      <Slot name={doc?.name} cursor={'pointer'} />
                                    </Box>
                                  );
                                })}
                            </Box>
                          );
                        })}
                    </Box>
                  )}
                </Transition>
                {/* Second div */}
                <Transition
                  mounted={!showFirst}
                  transition="scale"
                  duration={400}
                  timingFunction="ease">
                  {(styles) => (
                    <div
                      style={{
                        ...styles,
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        width: '100%',
                        height: 600,

                        marginTop: 20
                      }}>
                      {moveToDetails && (
                        <>
                          <Text size="md" fw={500}>
                            {moveToDetails?.categoryName}
                          </Text>

                          <Box
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'center',
                              alignItems: 'center',
                              gap: '1rem',
                              height: '285px',
                              marginTop: '15px',
                              padding: '2rem',
                              borderRadius: '8px',
                              boxShadow: '0 0 22px 0 #ccc'
                            }}>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={32}
                              height={32}
                              viewBox="0 0 16 16">
                              <path
                                fill="currentColor"
                                d="M10.8 0c.274 0 .537.113.726.312l3.2 3.428c.176.186.274.433.274.689V15a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1zM14 5h-3.5a.5.5 0 0 1-.5-.5V1H2v14h12zm-8.5 7a.5.5 0 1 1 0-1h5a.5.5 0 1 1 0 1zm0-3a.5.5 0 0 1 0-1h5a.5.5 0 1 1 0 1z"></path>
                            </svg>
                            <Text
                              size="xl"
                              fw={500}
                              style={{
                                width: '250px',
                                hyphens: 'auto',
                                wordBreak: 'break-all',
                                textAlign: 'center'
                              }}>
                              {moveToDetails?.slotName}
                            </Text>
                          </Box>
                        </>
                      )}
                    </div>
                  )}
                </Transition>
              </>
            )}
          </div>
        </Grid.Col>
      </Grid>
      <hr />
      <Flex
        direction="row"
        justify="end"
        align="center"
        mt={'md'}
        gap={10}
        style={{ position: 'sticky', bottom: 0 }}>
        <Button variant="outline" onClick={close}>
          Abbrechen
        </Button>
        {checked ? (
          <Button onClick={createNmoveSlotDocument} disabled={loading}>
            Erstellen & Verschieben{' '}
            {loading && <CircularProgress size={16} sx={{ marginLeft: '18px' }} />}
          </Button>
        ) : (
          <Button onClick={moveSlotDocument} disabled={!moveInto || loading}>
            Verschieben {loading && <CircularProgress size={16} sx={{ marginLeft: '18px' }} />}
          </Button>
        )}
      </Flex>
    </>
  );
};

const MoveSingleDocument = ({
  slotCategories,
  activeDocumetSlot,
  activeDocumentPage,
  close,
  documents
}) => {
  const [checked, setChecked] = useState(false);
  const [selectedDoc, setSelectedDoc] = React.useState(null);
  const [choosenDoc, setChoosenDoc] = React.useState(null);
  const [moveInto, setMoveInto] = useState(null);
  const [moveToDetails, setMoveToDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { id } = router.query;
  const dispatch = useDispatch();
  const [showFirst, setShowFirst] = useState(true);
  const [documentToDrop, setDocumentToDrop] = useState({});

  const moveSlotDocument = async () => {
    if (!moveInto) {
      toast.error('Please select a document slot to move into');
      return;
    }
    try {
      // API call
      setLoading(true);

      let res = await moveDocument('page', {
        loanAppId: id,
        pageId: activeDocumentPage?.id,
        slotToMoveId: moveInto
      });

      if (res && res?.data?.success && !res?.data?.error) {
        setTimeout(() => {
          dispatch(setFetchLoading(true));
          toast.success('Document moved successfully');
          close();
        }, 3000);
      } else {
        toast.error(res?.data?.error?.message || 'Failed to move document page');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 3000);
    }
  };

  const handleCtaegorySelect = (e) => {
    let value = JSON.parse(e.target.value);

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
        let resp = await moveDocument('page', {
          loanAppId: id,
          pageId: activeDocumentPage?.id,
          slotToMoveId: res.data?.data?.id
        });
        5;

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

  const handleTabChange = (e) => {
    setChecked(e === 'true');
  };

  return (
    <>
      <Grid gutter={{ base: 5, xs: 'md', md: 'xl', xl: 50 }} style={{ overflow: 'hidden' }}>
        <Grid.Col span={5}>
          <Text fs={'sm'} fw={500}>
            Ausgewählte Dokumentseite
          </Text>
          <hr />
          <Box
            mt={'md'}
            mb={'lg'}
            style={{
              border: '2px solid var(--mantine-color-success-5)',
              borderRadius: '8px'
            }}>
            <Slot name={activeDocumetSlot?.documentSlot?.name} />
            <Image
              src={activeDocumentPage?.mediaId?.url}
              width={150}
              height={150}
              alt="page"
              style={{
                width: '100%',
                maxHeight: '33vh',
                borderBottomLeftRadius: '6px',
                borderBottomRightRadius: '6px'
              }}
            />
          </Box>
        </Grid.Col>
        <Grid.Col span={2} p={0} style={{ alignSelf: 'center' }}>
          {loading && (
            <div
              style={{
                marginTop: '-120px'
              }}>
              <ArrowTransfer color="#60a5fa" speed="1.6s" arrowWidth={70} />
            </div>
          )}
        </Grid.Col>
        <Grid.Col span={5}>
          <Flex direction={'row'} justify={'space-between'} align={'center'}>
            <Box>
              <Tabs
                variant="unstyled"
                value={checked.toString()}
                classNames={classes}
                onChange={handleTabChange}>
                <Tabs.List grow>
                  <Tabs.Tab value={'false'}>Dokumentenliste</Tabs.Tab>
                  <Tabs.Tab value={'true'}>Katalog</Tabs.Tab>
                </Tabs.List>
              </Tabs>
            </Box>
            <div>
              {moveInto && (
                <Button
                  variant="default"
                  size="xs"
                  onClick={() => {
                    setShowFirst(true);
                    setMoveInto(null);
                  }}>
                  Back
                </Button>
              )}
            </div>
          </Flex>
          <hr />
          {/* First div */}
          <div style={{ position: 'relative', height: '45dvh' }}>
            {checked ? (
              <>
                {selectedDoc ? (
                  <>
                    <Flex direction={'row'} justify={'space-between'} align={'center'}>
                      <Slot name={selectedDoc?.name} cursor={'default'} />

                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => {
                          setSelectedDoc(null);
                          setDocumentToDrop({});
                        }}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={16}
                          height={16}
                          viewBox="0 0 24 24">
                          <path
                            fill="currentColor"
                            d="M19 11H7.14l3.63-4.36a1 1 0 1 0-1.54-1.28l-5 6a1 1 0 0 0-.09.15c0 .05 0 .08-.07.13A1 1 0 0 0 4 12a1 1 0 0 0 .07.36c0 .05 0 .08.07.13a1 1 0 0 0 .09.15l5 6A1 1 0 0 0 10 19a1 1 0 0 0 .64-.23a1 1 0 0 0 .13-1.41L7.14 13H19a1 1 0 0 0 0-2"></path>
                        </svg>
                      </Button>
                    </Flex>
                    <Box style={{ marginBlock: '1rem' }}>
                      <Stack>
                        {slotCategories &&
                          slotCategories.map((cat, index) => {
                            let match = cat?.type === selectedDoc?.type;

                            if (!match) return null;
                            return (
                              <Radio
                                name="acr"
                                value={JSON.stringify(cat)}
                                label={cat?.name}
                                key={cat?.name}
                                onChange={handleCtaegorySelect}
                              />
                            );
                          })}
                      </Stack>
                    </Box>
                  </>
                ) : (
                  <Katalog
                    categories={categories}
                    setSelectedDoc={setSelectedDoc}
                    choosenDoc={choosenDoc}
                    setChoosenDoc={setChoosenDoc}
                  />
                )}
              </>
            ) : (
              <>
                <Transition
                  mounted={showFirst}
                  transition="scale"
                  duration={400}
                  timingFunction="ease">
                  {(styles) => (
                    <Box
                      mt={'md'}
                      mb={'lg'}
                      style={{
                        ...styles,
                        height: '45dvh',
                        overflowY: 'auto',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%'
                      }}>
                      {slotCategories &&
                        slotCategories.map((slot) => {
                          // filter out activeDocumetSlot
                          const filteredDocs = (slot?.documentSlots || []).filter(
                            (doc) => doc?.id !== activeDocumetSlot?.id
                          );

                          // if no docs left, skip rendering this slot
                          if (filteredDocs.length === 0) return null;
                          return (
                            <Box key={slot?.id} mb={'sm'} style={{ marginRight: '10px' }}>
                              {slot?.documentSlots && slot?.documentSlots.length > 0 && (
                                <Text fs={'sm'} fw={500}>
                                  {slot?.name}
                                </Text>
                              )}
                              {slot?.documentSlots &&
                                slot?.documentSlots.length > 0 &&
                                slot?.documentSlots.map((doc, index) => {
                                  if (activeDocumetSlot?.id === doc?.id) return null;
                                  return (
                                    <Box
                                      key={doc?.id}
                                      mt={'sm'}
                                      style={{
                                        cursor: 'pointer',
                                        border:
                                          moveInto === doc?.id
                                            ? '2px solid var(--mantine-color-brand-5) '
                                            : 'none',
                                        borderRadius: '8px',
                                        cursor: 'pointer'
                                      }}
                                      onClick={() => {
                                        setMoveInto(doc?.id);
                                        setMoveToDetails({
                                          categoryName: slot?.name,
                                          slotName: doc?.name
                                        });
                                        setShowFirst(false);
                                      }}>
                                      <Slot name={doc?.name} cursor={'pointer'} />
                                    </Box>
                                  );
                                })}
                            </Box>
                          );
                        })}
                    </Box>
                  )}
                </Transition>
                {/* Second div */}
                <Transition
                  mounted={!showFirst}
                  transition="scale"
                  duration={400}
                  timingFunction="ease">
                  {(styles) => (
                    <div
                      style={{
                        ...styles,
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        width: '100%',
                        height: 600,

                        marginTop: 20
                      }}>
                      {moveToDetails && (
                        <>
                          <Text size="md" fw={500}>
                            {moveToDetails?.categoryName}
                          </Text>

                          <Box
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'center',
                              alignItems: 'center',
                              gap: '1rem',
                              height: '285px',
                              marginTop: '15px',
                              padding: '2rem',
                              borderRadius: '8px',
                              boxShadow: '0 0 22px 0 #ccc'
                            }}>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={32}
                              height={32}
                              viewBox="0 0 16 16">
                              <path
                                fill="currentColor"
                                d="M10.8 0c.274 0 .537.113.726.312l3.2 3.428c.176.186.274.433.274.689V15a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1zM14 5h-3.5a.5.5 0 0 1-.5-.5V1H2v14h12zm-8.5 7a.5.5 0 1 1 0-1h5a.5.5 0 1 1 0 1zm0-3a.5.5 0 0 1 0-1h5a.5.5 0 1 1 0 1z"></path>
                            </svg>
                            <Text
                              size="xl"
                              fw={500}
                              style={{
                                width: '250px',
                                hyphens: 'auto',
                                wordBreak: 'break-all',
                                textAlign: 'center'
                              }}>
                              {moveToDetails?.slotName}
                            </Text>
                          </Box>
                        </>
                      )}
                    </div>
                  )}
                </Transition>
              </>
            )}
          </div>
        </Grid.Col>
      </Grid>
      <hr />
      <Flex
        direction="row"
        justify="end"
        align="center"
        mt={'md'}
        gap={10}
        style={{ position: 'sticky', bottom: 0 }}>
        <Button variant="outline" onClick={close}>
          Abbrechen
        </Button>
        {checked ? (
          <Button
            onClick={createNmoveSlotDocument}
            disabled={loading || Object.keys(documentToDrop).length === 0}>
            Erstellen & Verschieben{' '}
            {loading && <CircularProgress size={16} sx={{ marginLeft: '18px' }} />}
          </Button>
        ) : (
          <Button onClick={moveSlotDocument} disabled={!moveInto || loading}>
            Verschieben {loading && <CircularProgress size={16} sx={{ marginLeft: '18px' }} />}
          </Button>
        )}
      </Flex>
    </>
  );
};

const Katalog = ({ categories, setSelectedDoc, choosenDoc, setChoosenDoc }) => {
  const [currentSlot, setCurrentSlot] = React.useState(categories[0]);
  const [searchValue, setSearchValue] = React.useState('');

  const [opened, setOpened] = React.useState(false);
  const [value, setValue] = React.useState(0);

  const docSelectHandler = (doc) => {
    setSelectedDoc({ ...doc, type: currentSlot?.type });
    setChoosenDoc({ ...doc, type: currentSlot?.type });
  };

  const [searchedCatalog, setSearchCatelog] = useState(null);
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const slotChangeHandler = (type) => {
    setCurrentSlot(categories.find((slot) => slot?.type === type) || '');
  };
  const categoryIcon = (type) => {
    switch (type) {
      case 'immobile':
        return <Icon icon="carbon:user" width={20} />;
      case 'antragsteller':
        return <Icon icon="carbon:home" width={20} />;
      case 'vorhaben':
        return <Icon icon="mdi:home-clock-outline" width={20} />;

      default:
        break;
    }
  };

  function filterPresets(search) {
    const lowerSearch = search.toLowerCase();

    return categories
      .map((category) => {
        const filteredPresets = category.presets.filter(
          (preset) =>
            preset.id.toLowerCase().includes(lowerSearch) ||
            preset.name.toLowerCase().includes(lowerSearch)
        );

        return filteredPresets.length > 0 ? { ...category, presets: filteredPresets } : null;
      })
      .filter(Boolean);
  }

  const handleSerach = (searchString) => {
    if (searchString.length >= 2) {
      let result = filterPresets(searchString);

      if (result && Array.isArray(result) && result.length > 0) {
        setSearchCatelog(result);
      }
    }
  };

  useEffect(() => {
    if (searchValue) {
      handleSerach(searchValue);
    }
  }, [searchValue]);
  return (
    <>
      <div>
        <Stack gap={'sm'} mx={'md'} mt={'md'}>
          <Box>
            <Input
              placeholder="Suchen"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              rightSectionPointerEvents="all"
              rightSection={
                <CloseButton
                  aria-label="Clear input"
                  onClick={() => setSearchValue('')}
                  style={{ display: searchValue ? undefined : 'none' }}
                />
              }
            />
          </Box>
          <Box style={{ position: 'relative' }}>
            <Menu
              width={'target'}
              offset={0}
              opened={opened}
              onChange={setOpened}
              disabled={searchValue}>
              <Menu.Target>
                <Flex
                  direction={'row'}
                  gap={'md'}
                  align="center"
                  className={
                    searchValue ? styles.slot_drop_down_mwnu_disabled : styles.slot_drop_down_mwnu
                  }>
                  <Flex align={'center'}>{categoryIcon(currentSlot?.type)}</Flex>
                  <Box>
                    <Text c={'#fff'} fontSize={'15px'}>
                      {currentSlot?.name}
                    </Text>
                  </Box>
                  <Flex align={'center'} ml="auto">
                    {opened && !searchValue ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={14.4}
                        height={16}
                        viewBox="0 0 1024 1280"
                        style={{
                          transform: 'rotate(180deg)',
                          transition: '.2s ease-in-out'
                        }}>
                        <path
                          fill="currentColor"
                          d="M1011 480q0 13-10 23L535 969q-10 10-23 10t-23-10L23 503q-10-10-10-23t10-23l50-50q10-10 23-10t23 10l393 393l393-393q10-10 23-10t23 10l50 50q10 10 10 23"
                          strokeWidth={32}
                          stroke="currentColor"></path>
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={14.4}
                        height={16}
                        viewBox="0 0 1024 1280"
                        style={{ transition: '.2s ease-in-out' }}>
                        <path
                          fill="currentColor"
                          d="M1011 480q0 13-10 23L535 969q-10 10-23 10t-23-10L23 503q-10-10-10-23t10-23l50-50q10-10 23-10t23 10l393 393l393-393q10-10 23-10t23 10l50 50q10 10 10 23"
                          strokeWidth={32}
                          stroke="currentColor"></path>
                      </svg>
                    )}
                  </Flex>
                </Flex>
              </Menu.Target>

              <Menu.Dropdown style={{ zIndex: 99999 }}>
                {!searchValue &&
                  categories.map((slot) => {
                    return (
                      <Menu.Item
                        onClick={() => slotChangeHandler(slot?.type)}
                        leftSection={categoryIcon(slot?.type)}
                        rightSection={
                          slot?.type === currentSlot?.type ? (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={18}
                              height={18}
                              viewBox="0 0 24 24">
                              <path
                                fill="currentColor"
                                d="M18.71 7.21a1 1 0 0 0-1.42 0l-7.45 7.46l-3.13-3.14A1 1 0 1 0 5.29 13l3.84 3.84a1 1 0 0 0 1.42 0l8.16-8.16a1 1 0 0 0 0-1.47"></path>
                            </svg>
                          ) : null
                        }
                        key={slot?.type}>
                        {slot?.name}
                      </Menu.Item>
                    );
                  })}
              </Menu.Dropdown>
            </Menu>
          </Box>
        </Stack>
      </div>
      {!searchValue && currentSlot && (
        <Box mx={'md'} my={'md'}>
          <Stack gap={'sm'} style={{ height: '33dvh', overflowY: 'scroll', padding: '3px' }}>
            {currentSlot?.presets.map((item) => {
              return (
                <div
                  key={item?.name}
                  onClick={() => {
                    docSelectHandler(item);
                  }}
                  style={{
                    cursor: 'pointer',
                    borderRadius: '8px',
                    boxShadow:
                      choosenDoc?.id === item?.id
                        ? ' 0 0 0px 2px var(--mantine-color-brand-5)'
                        : 'unset'
                  }}>
                  <Slot name={item?.name} cursor={'pointer'} />
                </div>
              );
            })}
          </Stack>
        </Box>
      )}
      {searchValue &&
        searchedCatalog &&
        Array.isArray(searchedCatalog) &&
        searchedCatalog.length > 0 && (
          <Box style={{ height: '33dvh', overflowY: 'scroll' }}>
            {searchedCatalog.map((item) => {
              return (
                <Box
                  key={`sear_${item?.name}`}
                  style={{
                    marginTop: '1.5rem',
                    padding: '0 12px',
                    overflowY: 'scroll'
                  }}>
                  <Text size="sm" fw={600} mb={4}>
                    {item?.name}
                  </Text>
                  <Stack gap={'sm'} mn={3} p={'3px'}>
                    {item?.presets.map((preset) => {
                      return (
                        <div
                          key={preset?.name}
                          style={{
                            cursor: 'pointer',
                            boxShadow:
                              choosenDoc?.id === item?.id
                                ? ' 0 0 0px 2px var(--mantine-color-brand-5)'
                                : 'unset'
                          }}
                          onClick={() => {
                            docSelectHandler(preset);
                          }}>
                          <Slot name={preset?.name} cursor={'pointer'} />
                        </div>
                      );
                    })}
                  </Stack>
                </Box>
              );
            })}
          </Box>
        )}
    </>
  );
};
