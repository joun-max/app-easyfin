import { Icon } from '@iconify/react';

import { Box, Button } from '@mui/material';
import Link from 'next/link';
import React from 'react';

{
  /* <Link href={`/manage/documents/${applicationId}?offerId=${row?.id}`}> */
}

function DocumentsTab({ activeOffer, applicationId }) {
  let url;
  console.log(activeOffer);
  if (activeOffer?._links) {
    let arr = activeOffer?._links?._self?.href.split('/');
    let offerNumber = arr[arr.length - 1];
    url = `/manage/documents/${applicationId}?integrationId=${activeOffer?.pool?.id}&caseId=${activeOffer?.pool?.caseId}&offerNumber=${offerNumber}&offerListId=${activeOffer?.ergebnislisteId}`;
  } else {
    url = `/manage/documents/${applicationId}?offerId=${activeOffer?.id}`;
  }

  return (
    <Box m={4}>
      <Link href={url} target="_blank">
        <Button variant="contained">Unterlagenakte für den Vorschlag öffnen</Button>
      </Link>
    </Box>
  );
}

export default DocumentsTab;
