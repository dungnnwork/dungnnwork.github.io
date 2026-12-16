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
  },
  {
    id: "anh-den-trang",
    name: "Ảnh đen trắng",
    image: "images/photos/anh-den-trang.webp",
    alt: "Ảnh selfie đen trắng của Nguyễn Ngọc Dũng",
    focus: "50% 40%"
  },
  {
    id: "ban-be-ao-vang-cam",
    name: "Họp mặt bạn bè",
    image: "images/photos/ban-be-ao-vang-cam.webp",
    alt: "Bốn người bạn khoác vai nhau ngồi trên chiếu trong nhà",
    focus: "50% 45%"
  },
  {
    id: "cung-ly",
    name: "Cụng ly",
    image: "images/photos/cung-ly.webp",
    alt: "Nhóm bạn vui vẻ cụng ly quanh mâm cơm trên chiếu",
    focus: "50% 40%"
  },
  {
    id: "doi-bong",
    name: "Đội bóng",
    image: "images/photos/doi-bong.webp",
    alt: "Đội bóng mặc áo xanh nhạt chụp ảnh chung trên sân cỏ ban đêm",
    focus: "50% 35%"
  },
  {
    id: "ban-be-cong-dinh",
    name: "Cổng đình",
    image: "images/photos/ban-be-cong-dinh.webp",
    alt: "Nhóm bạn chụp ảnh trước cổng đình có hai cột trụ khắc chữ",
    focus: "50% 45%"
  },
  {
    id: "ben-bo-ke",
    name: "Bên bờ kè",
    image: "images/photos/ben-bo-ke.webp",
    alt: "Nhóm bạn cười tươi chụp ảnh trên bờ kè lúc chiều muộn",
    focus: "50% 40%"
  },
  {
    id: "chup-nhom",
    name: "Chụp nhóm",
    image: "images/photos/chup-nhom.webp",
    alt: "Bốn người bạn chụp ảnh tự sướng với hiệu ứng ngôi sao",
    focus: "50% 40%"
  },
  {
    id: "ben-chua",
    name: "Bên ngôi chùa",
    image: "images/photos/ben-chua.webp",
    alt: "Ba người đứng trò chuyện, một người bế em bé, trước ngôi chùa mái ngói",
    focus: "50% 30%"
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
