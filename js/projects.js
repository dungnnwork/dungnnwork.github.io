// Real photos shown first in the Gallery. `focus` sets which part stays visible in square thumbnails.
const doaPhotos = [
  {
    id: "ngoi-tren-cot",
    name: "Ngồi trên cột đá",
    image: "images/photos/ngoi-tren-cot.webp",
    alt: "Nguyễn Ngọc Dũng ngồi trên cột đá chạm khắc, mặc áo khoác da đen",
    focus: "50% 25%"
  },
  {
    id: "toan-than",
    name: "Toàn thân",
    image: "images/photos/toan-than.webp",
    alt: "Nguyễn Ngọc Dũng mặc sơ mi xanh nhạt, quần âu đen, đứng ở ban công",
    focus: "50% 20%"
  }
];

const doaProjects = [
  {
    id: "smart-locker",
    name: "Smart Locker",
    category: "Ứng dụng tủ đồ thông minh",
    image: "images/projects/smart-locker.svg",
    alt: "Tủ đồ thông minh có một ô đang mở và điện thoại hiển thị sơ đồ ô tủ",
    description: "Ứng dụng di động cho hệ thống tủ đồ thông minh. Người dùng chọn ô tủ còn trống, gửi và nhận đồ bằng mã QR, OTP, thẻ RFID hoặc Face ID, đồng thời theo dõi trạng thái tủ theo thời gian thực.",
    detail: {
      name: "Nhận đồ bằng QR",
      image: "images/projects/smart-locker-detail.svg",
      alt: "Màn hình nhận đồ với mã QR và mã OTP bốn chữ số"
    }
  },
  {
    id: "access-control",
    name: "Access Control Ecosystem",
    category: "Hệ sinh thái kiểm soát ra vào",
    image: "images/projects/access-control.svg",
    alt: "Cửa ra vào có đầu đọc thẻ và điện thoại đang xác thực khuôn mặt",
    description: "Ứng dụng di động trong hệ sinh thái kiểm soát ra vào. Người dùng mở cửa bằng mobile key, xác thực khuôn mặt, quản lý quyền truy cập theo khu vực và xem lịch sử ra vào ngay trên điện thoại.",
    detail: {
      name: "Lịch sử ra vào",
      image: "images/projects/access-control-detail.svg",
      alt: "Màn hình danh sách lịch sử ra vào theo từng cửa và phương thức xác thực"
    }
  },
  {
    id: "hrm",
    name: "HRM",
    category: "Ứng dụng quản lý nhân sự",
    image: "images/projects/hrm.svg",
    alt: "Điện thoại hiển thị nút chấm công cạnh biểu đồ công tháng",
    description: "Ứng dụng quản lý nhân sự cho nhân viên: chấm công theo GPS hoặc Wi-Fi văn phòng, xem bảng công, tạo đơn nghỉ phép và theo dõi trạng thái phê duyệt.",
    detail: {
      name: "Bảng công",
      image: "images/projects/hrm-detail.svg",
      alt: "Màn hình lịch bảng công tháng với số giờ làm và số ngày phép còn lại"
    }
  }
];
