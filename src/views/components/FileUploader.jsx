import { useEffect, useState } from "react";
import Image from "next/image";
// ** MUI Imports
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

// ** Icon Imports
import Icon from "src/@core/components/icon";

// ** Third Party Imports
import { useDropzone } from "react-dropzone";
import { DropBox } from "@/@core/components/styledComponents";
import { Button, Grid, Stack, Tooltip } from "@mui/material";

const FileUploader = ({
  uploadFile,
  removeFile,
  onChange,
  name = undefined,
  uploaded=undefined
}) => {
  const [files, setFiles] = useState([]);
  const image = ["jpg","jpeg", "png"];
  const pdf = ["pdf"];
  const docs = ["doc", "docx"];

  useEffect(()=>{
    console.log("uploaded",uploaded)
    if(uploaded.length>0){
      setFiles(uploaded)
    }
  },[uploaded])

  const upload = (e) => {
    e.stopPropagation();
    uploadFile(files, name);
  };

  const remove = (e) => {
    e.stopPropagation();
    setFiles([]);
    removeFile();
  };

  // ** Hooks
  const { getRootProps, getInputProps } = useDropzone({
    multiple: false,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/*' : ['.pdf','.doc','.docx']
    },
    onDrop: (acceptedFiles) => {
      onChange(acceptedFiles[0]);
      uploadFile(acceptedFiles[0],name)
      setFiles(acceptedFiles.map((file) => Object.assign(file)));
    },
  });



  const getFileIcon = (file) => {
  console.log("file",file)
    let type = file[0] ? file[0]?.name?.split(".")[1] : file?.name?.split(".")[1];
    let name = file[0] ? file[0].name : file?.name

    if (image.includes(type)) {
      return (
        <>
          <Icon icon="tabler:photo" />
          <Tooltip title={name}>
          <Typography as="small" sx={{maxWidth:"100px",fontSize:"13px",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{name}</Typography>
          </Tooltip>
        </>
      );
    } else if (pdf.includes(type)) {
      return (
        <>
          <Icon icon="tabler:file-type-pdf" />
          <Typography as="small" sx={{maxWidth:"100px",fontSize:"13px",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{name}</Typography>
        </>
      );
    } else if (docs.includes(type)) {
      <>
        <Icon icon="tabler:file-type-docx" />
        <Typography as="small" sx={{maxWidth:"100px",fontSize:"13px",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{name}</Typography>
      </>;
    } else {
      return "File type not supported";
    }
  };

  return (
    <DropBox {...getRootProps({ className: "dropzone" })}>
      <input {...getInputProps()} />

      <Box
        sx={{
          display: "flex",
          textAlign: "center",
          alignItems: "center",
          flexDirection: "row",
          justifyContent: "center",
        }}
      >
        {files.length===0 ? (
          <Typography variant="h6" sx={{ fontSize: "15px" }}>
          click to upload
        </Typography>
        ) : (
          getFileIcon(files)
        )}
        
      </Box>
    </DropBox>
  );
};

export default FileUploader;
