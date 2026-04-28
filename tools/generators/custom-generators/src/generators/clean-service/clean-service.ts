import { formatFiles, generateFiles, Tree, installPackagesTask } from '@nx/devkit';
import { applicationGenerator } from '@nx/express';
import * as path from 'path';

interface Schema {
  name: string;
}

export default async function (tree: Tree, options: Schema) {
  const serviceName = options.name;
  const projectRoot = `apps/backend/${serviceName}`;

  console.log(`⏳ Đang khởi tạo microservice: ${serviceName}...`);

  // 1. Gọi Express Generator để tạo cấu trúc app cơ bản & config Nx
  await applicationGenerator(tree, {
    name: serviceName,
    directory: projectRoot,
    skipFormat: true,
  });

  // 2. Xóa các file mặc định không cần thiết của Express
  tree.delete(`${projectRoot}/src/app`);
  tree.delete(`${projectRoot}/src/main.ts`);
  tree.delete(`${projectRoot}/src/assets`);

  // 3. Clone các file từ thư mục template của chúng ta vào service mới
  generateFiles(
    tree,
    path.join(__dirname, 'files'), // Thư mục chứa template (sẽ tạo ở bước sau)
    projectRoot,
    {
      template: '', // Bắt buộc để Nx hiểu đây là template
      name: serviceName, // Biến <%= name %> sẽ được thay thế trong template
      className: toPascalCase(serviceName), // vd: user-service -> UserService
    },
  );

  // 4. Format lại toàn bộ code cho đẹp
  await formatFiles(tree);

  console.log(`✅ Đã tạo xong kiến trúc Clean Architecture cho ${serviceName}!`);

  return () => {
    installPackagesTask(tree);
  };
}

// Hàm tiện ích chuyển 'user-service' thành 'UserService'
function toPascalCase(str: string) {
  return str
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}
