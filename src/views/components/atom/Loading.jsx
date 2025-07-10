import React from 'react'
import { Flex, Loader } from "@mantine/core";

const Loading = () => {
  return (
    <Flex
        justify={"center"}
        align={"center"}
        style={{ minHeight: "30dvh", flexDirection: "column" }}
      >
        <Loader size={30} />
      </Flex>
  )
}

export default Loading