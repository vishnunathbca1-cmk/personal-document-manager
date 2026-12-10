export interface FlatFolder {
  id: string;
  name: string;
  parentId: string | null;
}

export interface FolderTreeNode extends FlatFolder {
  children: FolderTreeNode[];
}

export interface FlatFolderOption extends FlatFolder {
  depth: number;
}

export function buildFolderTree(folders: FlatFolder[]): FolderTreeNode[] {
  const map = new Map<string, FolderTreeNode>();
  folders.forEach((folder) => map.set(folder.id, { ...folder, children: [] }));

  const roots: FolderTreeNode[] = [];
  map.forEach((node) => {
    if (node.parentId && map.has(node.parentId)) {
      map.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  const sortRecursive = (nodes: FolderTreeNode[]) => {
    nodes.sort((a, b) => a.name.localeCompare(b.name));
    nodes.forEach((node) => sortRecursive(node.children));
  };
  sortRecursive(roots);

  return roots;
}

export function flattenFolderTree(nodes: FolderTreeNode[], depth = 0): FlatFolderOption[] {
  return nodes.flatMap((node) => [
    { id: node.id, name: node.name, parentId: node.parentId, depth },
    ...flattenFolderTree(node.children, depth + 1),
  ]);
}

export function getFolderOptions(folders: FlatFolder[]): FlatFolderOption[] {
  return flattenFolderTree(buildFolderTree(folders));
}
