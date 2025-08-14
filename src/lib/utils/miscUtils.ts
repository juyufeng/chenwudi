import { trackEvent } from "@aptabase/web";
import { invoke } from "@tauri-apps/api/core";

export function stringToHash(input: string) {
  var hash = 0;
  if (input.length === 0) {
    return hash.toString().padStart(10, '0'); // 如果输入为空，返回带前导零的10位哈希值
  }
  for (var i = 0; i < input.length; i++) {
    var char = input.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // 转换为32位整数
  }
  return Math.abs(hash).toString().slice(0, 10).padStart(10, '0'); // 返回带前导零的10位哈希值
}

export function readableFileSize(fileSize: number): string {
	if (!fileSize) return '';
	// 将文件大小转换为 KB、MB、GB
	if (fileSize < 1000) {
		return fileSize + ' B';
	} else if (fileSize < 1000000) {
		return (fileSize / 1000).toFixed(1) + ' KB';
	} else if (fileSize < 1000000000) {
		return (fileSize / 1000000).toFixed(1) + ' MB';
	}
	return (fileSize / 1000000000).toFixed(1) + ' GB';
}

export function resetColumnSize() {
  const resizers = document.querySelectorAll('.resizer');
  resizers.forEach((el) => {
    var clickEvent = document.createEvent ('MouseEvents');
    clickEvent.initEvent ('dblclick', true, true);
    el.dispatchEvent (clickEvent);
  });
}

export function categoriseExtensions(received_filetypes: FileTypes[]) {
  let allowedExtensions: FileTypesDropdown = {
		categories: [],
		items: []
	};
  received_filetypes.forEach((extension) => {
    if (allowedExtensions.categories.indexOf(extension.file_type_category) === -1) {
      allowedExtensions.categories.push(extension.file_type_category);
    }
  });
  allowedExtensions.items = received_filetypes;
  // 按字母顺序排序 allowedExtensions.categories
  allowedExtensions.categories.sort();
  return allowedExtensions;
}

export function setExtensionCategory(extension: string | undefined, allowedExtensions: FileTypesDropdown) {
  console.log("extension:", extension);
  
  if (extension === 'any') {
    return extension;
  }
  let fileTypeString = "";
  // 对于 allowedExtensions.items 中的每个项目，检查 item.file_type_category 是否等于 extension
  // 如果是，将其添加到 fileTypeString
  allowedExtensions.items.forEach((item) => {
    if (item.file_type_category === extension) {
      fileTypeString += item.file_type + ",";
    }
  });
  // 移除末尾的逗号
  fileTypeString = fileTypeString.slice(0, -1);
  return fileTypeString;
}

export async function openInBrowser(what: string) {
  if (what === 'deadline') {
    trackEvent('magic:deadline');
    await invoke('open_file_or_folder', { filePath: 'https://buzo.tools/deadline/' });
  } else if (what === 'bmac') {
    trackEvent('magic:bmac');
    await invoke('open_file_or_folder', { filePath: 'https://www.buymeacoffee.com/thatgurjot' });
  } else {
    trackEvent('open:' + what);
    await invoke('open_file_or_folder', { filePath: what });
  }
}

export function getFormattedDate() {
  const months = [
      "一月", "二月", "三月", "四月", "五月", "六月",
      "七月", "八月", "九月", "十月", "十一月", "十二月"
  ];

  const date = new Date();

  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');

  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 小时 '0' 应该是 '12'

  return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
}