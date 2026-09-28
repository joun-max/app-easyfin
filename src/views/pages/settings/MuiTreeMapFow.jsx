'use client';

import React from 'react';
import { Box, Avatar, Typography, Paper, Chip } from '@mui/material';
import AddBoxIcon from '@mui/icons-material/AddBox';
import IndeterminateCheckBoxIcon from '@mui/icons-material/IndeterminateCheckBox';
import { SimpleTreeView, TreeItem } from '@mui/x-tree-view';

const MuiTreeMapFlow = ({ tree = [], loggedId }) => {
  /**
   * Render a single node recursively
   */

  const renderNode = (node) => {
    if (!node) return null;

    const user = node?.user || {};

    const nodeId = node?._id?.toString();

    const isLoggedInUser = nodeId === loggedId?.toString();

    return (
      <TreeItem
        key={nodeId}
        itemId={nodeId}
        label={
          <Paper
            elevation={0}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              padding: '10px 14px',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              minWidth: 280,
              maxWidth: { xs: '100%', sm: '100%', md: '600px' },
              // backgroundColor: '#fff',
              backgroundColor: isLoggedInUser ? '#cceaff' : '#fff',
              my: 0.5,

              '&:hover': {
                backgroundColor: '#f8f9fa'
              }
            }}>
            <Avatar
              src={user?.avatar?.url || undefined}
              alt={`${user?.firstName || ''} ${user?.lastName || ''}`}
              sx={{
                width: 40,
                height: 40,
                fontSize: 16
              }}>
              {user?.firstName?.charAt(0)?.toUpperCase() || '?'}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body1" fontWeight={600} fontSize={'16px'} noWrap>
                {user?.firstName || ''} {user?.lastName || ''}
              </Typography>

              <Typography variant="body2" color="text.secondary" noWrap mb={1} fontSize={'14px'}>
                {user?.email || '-'}
              </Typography>

              {node?.role && (
                <Chip
                  label={node.role}
                  size="small"
                  color={node.role === 'OWNER' ? 'warning' : isLoggedInUser ? 'primary' : 'info'}
                  sx={{
                    mt: 0.5,
                    height: 22,
                    fontSize: 11
                  }}
                />
              )}
            </Box>
          </Paper>
        }>
        {node?.children?.map((child) => renderNode(child))}
      </TreeItem>
    );
  };

  /**
   * If buildHierarchyTree returns:
   *
   * {
   *   _id: "...",
   *   role: "Owner",
   *   children: [...]
   * }
   *
   * convert it to an array for TreeView.
   */
  const nodes = Array.isArray(tree) ? tree : [tree];

  if (!tree || !nodes.length) {
    return (
      <Box
        sx={{
          py: 5,
          textAlign: 'center'
        }}>
        <Typography color="text.secondary">No company hierarchy found</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: { xs: '100%', sm: '100%', md: '600px' },
        overflowX: 'auto',
        overflowY: 'auto',
        p: 4
      }}>
      <SimpleTreeView
        // defaultExpandedItems={['grid']}
        slots={{
          expandIcon: AddBoxIcon,
          collapseIcon: IndeterminateCheckBoxIcon
        }}

        defaultExpandedItems={nodes.map((node) => node?._id?.toString())}
        sx={{
          minWidth: 350,

          '& .MuiTreeItem-content': {
            padding: 0,
            borderRadius: 1
          },

          '& .MuiTreeItem-group': {
            marginLeft: 5,
            paddingLeft: '25px',
            borderLeft: '1px dashed',
            borderColor: 'divider'
          }
        }}>
        {nodes.map((node) => renderNode(node))}
      </SimpleTreeView>
    </Box>
  );
};

export default MuiTreeMapFlow;
