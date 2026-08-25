import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import React, { useState } from 'react';

import { LinearProgress } from '@mui/material';
import { uploadFileToCaseId, uploadSlotDocumentApi } from '@/services/api';
import configs from '@/configs/config';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
import { setFetchLoading } from '@/redux/slices/documentSlice';
import { useDispatch, useSelector } from 'react-redux';
import CustomerSlotSortable from './CustomerSlotSortable';

const DocSlots = ({
  roleTyp,
  itemName,
  slot = [],
  clickHandler,
  active,
  removeSlotItem,
  activeDragItem,
  overId,
  type,
  customerDocumentList,
  setCustomerDocumentList
}) => {
  const { user } = useAuth();
  const router = useRouter();
  const { id } = router?.query;
  const [dragOverId, setDragOverId] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);
  const dispatch = useDispatch();
  const [contextMenu, setContextMenu] = React.useState({
    visible: false,
    x: 0,
    y: 0,
    id: null,
    categoryId: null
  });

  const handleDragOver = (e, id) => {
    e.preventDefault();

    if (e.dataTransfer.types.includes('Files')) {
      setDragOverId(id);
    }
  };

  const handleDragLeave = () => {
    setDragOverId(null);
  };

  const handleDrop = async (e, slotItem, categoryId) => {
    e.preventDefault();
    setDragOverId(null);

    const files = Array.from(e.dataTransfer.files);
    if (!files.length) return;

    setUploadingId(slotItem.id);
    if (files && files.length > 0) {
      const file = files[0]; // first selected file

      if (
        file?.type !== 'image/png' &&
        file?.type !== 'image/jpeg' &&
        file?.type !== 'image/jpg' &&
        file?.type !== 'application/pdf'
      ) {
        toast.error('Incorrect file type(accepts PNG,JPEG,JPG,PDF)');
        return false;
      }

      if (file?.size > configs.maxFileSizeInKB) {
        toas.error('File size is too large. max size 25MB');
        return false;
      }

      uploadToCaseSlot(files[0], slotItem.id);
    }
  };

  const uploadToCaseSlot = async (formData, slotItemId) => {
    try {
      let key = `media/${user?.roleData?.companyId}/cases/${id}/document/${Date.now().toString()}`;
      let contentType = formData?.type;
      let type = 'BANK_DOCUMENT';
      console.log('APPID222', id);
      console.log('router ID22', router.query.id);
      let resUrl = await generateSignedUrl({
        key,
        contentType,
        type,
        caseId: id
      });

      if (resUrl && resUrl.success && resUrl?.data) {
        let upload = await uploadViaSignedUrl({
          file: formData,
          contentType: contentType,
          url: resUrl?.data?.signedUrl
        });

        if (upload && upload?.status === 200) {
          let res = await uploadSlotDocumentApi(id, slotItemId, {
            name: formData.name,
            path: resUrl?.data?.key,
            fileSize: formData.size,
            fileType: formData?.type
          });
          if (res && res?.data?.success) {
            dispatch(setFetchLoading(true));
            toast.success('Successfully Uploaded');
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
      console.log('ERROR', error);
    } finally {
      setUploadingId(null);
    }
  };

  let items =
    slot && Array.isArray(slot?.documentSlots) && slot?.documentSlots.map((slt) => slt.id);

  return (
    <>
      <SortableContext items={items || []}>
        {slot &&
          Array.isArray(slot?.documentSlots) &&
          slot?.documentSlots
            ?.filter(Boolean)
            ?.sort((a, b) => a.sortOrder - b.sortOrder)
            .map((slotItem, index) => {
              return (
                <React.Fragment key={slotItem.id}>
                  <div
                    className=""
                    style={{
                      border: dragOverId === slotItem.id ? '2px dashed #1976d2' : 'transparent',
                      background: dragOverId === slotItem.id ? '#f5faff' : 'transparent',
                      position: 'relative'
                    }}
                    onDragOver={(e) => handleDragOver(e, slotItem.id)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, slotItem, slotItem?.preset?.categoryId)}>
                    <CustomerSlotSortable
                      name={slotItem?.name}
                      id={slotItem?.id}
                      data={slotItem}
                      key={slotItem?.id}
                      categoryId={slotItem?.preset?.categoryId}
                      itemName={itemName}
                      roleTyp={roleTyp}
                      clickHandler={clickHandler}
                      active={active}
                      removeSlotItem={removeSlotItem}
                      activeDragItem={activeDragItem}
                      overId={overId}
                      contextMenu={contextMenu}
                      setContextMenu={setContextMenu}
                      type={type}
                      customerDocumentList={customerDocumentList}
                      lstItem={index}
                      setCustomerDocumentList={setCustomerDocumentList}
                    />
                    {uploadingId === slotItem.id && <LinearProgress sx={{ height: '3px' }} />}
                  </div>
                </React.Fragment>
              );
            })}
      </SortableContext>
    </>
  );
};

export default DocSlots;
