import { GoogleGenAI, Modality, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { CATEGORIZED_STYLES, BACK_CORRESPONDING_PROMPTS } from '../constants';

/**
 * Intelligent Prompt Builder that detects surface materials (fabric, wood, stone, straw, studio, etc.)
 * and applies specific physical light-material interaction rules (scattering, soft contact shadows, 
 * micro-indentations, subtle reflections, and color bleeding) so products look realistically placed on the background.
 */
export const enhancePromptWithPhysics = (styleText: string, styleKey: string, lightingPreset?: string): string => {
  const text = (styleText + " " + styleKey).toLowerCase();

  let materialType = "";
  let physicsRules = "";

  if (text.includes("tuiluoidungtraicay 2") || text.includes("tuiluoidungtraicay2")) {
    materialType = "một chiếc bàn thật bằng gỗ nguyên tấm sáng màu đặt vững chắc ngoài trời trong vườn cây ăn trái (a real solid light-colored wood slab table sturdily placed outdoors in an orchard)";
    physicsRules = `
  - **Bàn Gỗ Thật Đặt Vững Chắc Ngoài Trời (Sturdy Real Wood Table Outdoors)**: Chiếc bàn gỗ nguyên tấm là một chiếc bàn thật có kết cấu chân đế vững chắc đặt trực tiếp trên mặt đất ngoài trời, tuyệt đối không phải một tấm gỗ mỏng hay ván gỗ lơ lửng không rõ nguồn đỡ. Mặt bàn phẳng sạch mờ, màu gỗ tự nhiên, thớ vân gỗ nhẹ nhàng chân thực, mép bàn có độ dày vừa phải rõ rệt và tạo cảm giác được kê chắc chắn, vững chãi trong không gian thực tế. Khung hình chụp chỉ lấy một phần mặt bàn vừa đủ quanh chân sản phẩm để tránh cảm giác là một chiếc bàn dài lê thê.
  - **Tương Tác Vật Lý Chân Thực & Không Khe Sáng (Solid Physical Contact & Anti-floating)**: Sản phẩm đặt trực tiếp và chắc chắn hoàn toàn trên mặt bàn gỗ; phần đáy/dưới của sản phẩm chạm sát vững vàng và tiếp xúc rõ rệt với bề mặt gỗ tại nhiều điểm vật lý dựa theo trọng lượng thực tế, tuyệt đối không có khe hở sáng hay khoảng trống lơ lửng bên dưới sản phẩm.
  - **Bóng Đổ Siêu Ngắn Bám Sát Ngoài Trời (Short Outdoor Contact Shadows)**: Bóng đổ tiếp xúc cực kỳ ngắn, đổ rất hẹp và đậm màu nhất ngay sát các điểm tiếp xúc vật lý trực tiếp dưới chân sản phẩm rồi tản mượt ra ngoài, hoàn toàn phù hợp với ánh sáng tự nhiên khuếch tán ngoài trời để khóa chặt sản phẩm cố định trên thớ gỗ.
  - **Phối Cảnh Linh Hoạt & Hậu Cảnh Vườn Cây (Flexible Camera Perspective & Orchard Backdrop)**: Tự động điều chỉnh góc xoay phối cảnh và độ nghiêng của chiếc bàn gỗ khớp chính xác 100% theo góc chụp camera của ảnh gốc. Phía sau chỉ cần để lộ một phần cây xanh, bãi cỏ mềm mại hoặc nền đất mộc mạc của vườn cây ăn trái được làm mờ nhẹ (soft bokeh) để tập trung tối đa vào sản phẩm.
  - **Ánh Sáng Ban Ngày Dịu Nhẹ Đồng Nhất (Uniform Natural Soft Daylight)**: Sử dụng ánh sáng ban ngày tự nhiên dịu mát, rải đều trong trẻo và đồng nhất hoàn hảo giữa sản phẩm, mặt bàn gỗ và không gian vườn cây phía sau. Tổng thể giống như một bức ảnh chụp thật tại vườn, tự nhiên, hài hòa tuyệt đối và không có bất kỳ cảm giác dàn dựng hay vật thể bị cắt ghép lơ lửng.`;
  } else if (text.includes("sanxuat3") || text.includes("sanxuat 3")) {
    materialType = "bàn thao tác mặt thép không gỉ xám bạc mờ xước mịn và sàn bê tông epoxy nhà xưởng (matte brushed stainless steel workbench & industrial epoxy concrete floor)";
    physicsRules = `
  - **Bàn Thép Không Gỉ & Sàn Bê Tông Epoxy Đồng Bộ (Stainless Steel Workbench & Industrial Epoxy Floor)**: Bối cảnh nhà xưởng công nghiệp thật với một bàn thao tác mặt thép không gỉ xám bạc mờ, hơi xước mịn, và sàn bê tông epoxy nhà xưởng màu xám nâu hơi loang nhẹ tự nhiên. Mặt bàn và sàn đồng bộ hoàn hảo trong cùng một môi trường nhà xưởng công nghiệp chân thực và nhất quán.
  - **Phối Cảnh Linh Hoạt Theo Góc Máy Ảnh Gốc (Flexible Camera Perspective)**: Tự động điều chỉnh góc nhìn theo ảnh gốc; nếu góc từ trên cao thì lộ một phần sàn quanh mép bàn, nếu góc ngang thì thấy hậu cảnh nhà xưởng và máy móc mờ tự nhiên (soft bokeh).
  - **Tương Tác Vật Lý Chân Thực & Tránh Khe Sáng (Solid Physical Contact & Anti-floating)**: Sản phẩm tì trực tiếp và chắc chắn hoàn toàn lên mặt bàn thép không gỉ, chạm mặt bàn tại nhiều điểm tiếp xúc tự nhiên dựa theo hình dáng và sức nặng thực tế, tuyệt đối không có khe sáng bên dưới hay cảm giác lơ lửng.
  - **Bóng Tiếp Xúc Siêu Ngắn Bám Sát (Short Contact Shadow)**: Bóng tiếp xúc rất ngắn, đổ sát ngay dưới vật thể và đậm nét tại kẽ chạm rồi tản mượt ra ngoài, hoàn toàn phù hợp với ánh sáng xưởng công nghiệp.
  - **Ánh Sáng Nhà Xưởng Đồng Nhất (Uniform Industrial Lighting)**: Ánh sáng ban ngày hoặc dàn đèn nhà xưởng chiếu khuếch tán đồng đều giữa sản phẩm, mặt bàn thép và không gian xung quanh, tạo tổng thể chân thực như ảnh chụp thật.`;
  } else if (text.includes("luoibochoa2")) {
    materialType = "vải cotton gingham màu đỏ gạch và trắng ngà đã giặt mềm trải hơi xô lệch trên bãi cỏ (soft brick-red and ivory white gingham cotton cloth ruffled on green grass)";
    physicsRules = `
  - **Vải Gingham Đỏ Gạch & Trắng Ngà Trên Cỏ (Gingham Cotton Cloth on Grass)**: Mặt nền là một tấm vải cotton gingham màu đỏ gạch và trắng ngà đã giặt mềm mại, trải hơi xô lệch, nhăn nhúm nhẹ nhàng trên bãi cỏ xanh tươi mát ngoài trời. Tấm vải có những nếp gấp lớn, lượn sóng nhẹ lượn theo mặt đất cỏ không bằng phẳng bên dưới. Ô kẻ caro (gingham check pattern) có kích cỡ lớn, màu hơi bạc và không quá sắc nét, nhìn vô cùng mềm mại, dịu mắt và tự nhiên.
  - **Độ lún vật lý chân thực dưới sản phẩm (Physical Weight & Soft Sinking)**: Do tính chất xốp mềm của thảm cỏ bên dưới tấm vải cotton, sản phẩm đặt lên vải sẽ có độ lún nhẹ tự nhiên ngay bên dưới chân đế, tạo cảm giác chịu lực vật lý chân thật 100%. Một ít ngọn cỏ mọc sát, chạm và xen nhẹ quanh các mép vải ngoài rìa.
  - **Ánh sáng trời râm dịu & Bóng mềm (Soft Overcast Light & Low Contrast)**: Ánh sáng ban ngày trời râm dịu, độ tương phản thấp (soft diffused overcast light), không có tia nắng chói gắt hay vệt loang lổ. Bóng đổ tiếp xúc trực tiếp dưới đáy sản phẩm cực kỳ loãng, mềm mịn, mỏng nhẹ sát mặt vải, tạo cảm giác hoàn toàn là ảnh chụp thật tự nhiên bằng máy ảnh chuyên nghiệp ngoài trời, tuyệt đối không có cảm giác ghép nền hay cắt dán.`;
  } else if (text.includes("luoibochoa") || text.includes("picnic") || text.includes("thảm") || text.includes("vải") || text.includes("caro") || text.includes("khăn trải")) {
    materialType = "tấm khăn cotton gingham đỏ trắng mềm mại đặt trên bãi cỏ (soft red and white gingham cotton picnic cloth on green grass)";
    physicsRules = `
  - **Khăn Picnic Gingham Đỏ Trắng Trên Cỏ (Red and White Gingham Cloth on Grass)**: Mặt nền là một tấm khăn picnic bằng chất liệu vải cotton gingham đỏ trắng trải trên bãi cỏ xanh tươi mát ngoài trời. Phần ô kẻ đỏ trên khăn có tông màu đỏ tươi hơn một chút, rõ nét hơn và đều màu hơn nhưng vẫn giữ được sắc thái tự nhiên, tuyệt đối không quá gắt, không có màu neon chói lọi, không bị ngả sang cam hay hồng. Các phần còn lại của khăn và thảm cỏ giữ nguyên cảm giác tự nhiên mộc mạc.
  - **Nếp gấp vải mềm & Tương tác vật lý (Soft Folds & Real Interaction)**: Tấm vải có các nếp gấp mềm mại, lượn sóng nhẹ nhàng tự nhiên theo thảm cỏ không phẳng bên dưới. Sản phẩm đặt ngay ngắn trên khăn có bóng tiếp xúc siêu mềm mại, loãng mịn và ôm nhẹ sát chân sản phẩm, tạo tổng thể chân thực hoàn hảo như ảnh chụp thật bằng máy ảnh ngoài trời.
  - **Ánh sáng ban ngày dịu nhẹ (Soft Diffused Daylight)**: Ánh sáng ban ngày dịu mát, đồng đều, không quá gắt, không có vệt nắng cháy chói lòa hay phản chiếu bóng đổ đậm đen thô cứng, hoàn toàn loại bỏ mọi cảm giác cắt dán hay ghép nền giả tạo.`;
  } else if (text.includes("gỗ") || text.includes("wood") || text.includes("bàn gỗ") || text.includes("kệ gỗ") || text.includes("thớt")) {
    materialType = "gỗ tự nhiên (wooden surface)";
    physicsRules = `
  - **Tán xạ mờ & Phản xạ (Rough Specular Highlights)**: Vân gỗ mộc phẳng hấp thụ ánh sáng và tạo ra các điểm sáng phản xạ mờ (rough specular reflections) rất nhẹ theo chiều thớ gỗ tự nhiên.
  - **Bóng tiếp xúc đa lớp (Dual-layer Contact Shadows)**: Tạo bóng tiếp xúc (ambient occlusion shadow) cực kỳ mỏng và đậm sắc nét ở sát điểm chạm tiếp giáp, bao quanh bởi bóng đổ chính (main shadow) khuếch tán mềm mịn dốc theo hướng nguồn sáng gốc.
  - **Phản xạ màu (Color Bleeding)**: Ánh sáng ấm vàng-nâu của gỗ hắt nhẹ lên chân sản phẩm để khóa chặt sản phẩm vào mặt bàn.`;
  } else if (text.includes("luoinhuadanang")) {
    materialType = "nền phẳng cứng nhám sần hạt màu vàng ấm (rigid matte textured yellow surface)";
    physicsRules = `
  - **Tấm nền phẳng cứng hoàn hảo, phẳng lặng tuyệt đối (Flat & Solid Surface)**: Mặt nền là một tấm nền cứng màu vàng ấm áp (hex color code: #E4C590), hoàn toàn phẳng lặng 100%, có độ cứng cực cao, tuyệt đối không bị lún, không bị lõm, không có bất kỳ nếp gấp, vết cắt hay vùng trũng hình vuông/hình chữ nhật nào ở giữa.
  - **Độ nhám sần hạt rõ rệt và đồng đều tuyệt đối (Uniform Sandy/Granular Roughness)**: Bề mặt là chất liệu nhám sần sùi rõ rệt hơn, nhìn giống như là các hạt cát cứng li ti sần sùi đều đặn dính chặt trên bề mặt phẳng cứng (giống như nhám giấy ráp mịn hoặc tấm nhựa cứng nhám sần sỏi mịn). Độ nhám này đồng nhất 100% trên khắp toàn bộ tấm nền, tuyệt đối không có vết xước, không có vệt cát chảy, không có đụn cát gồ ghề hay vệt cát loang lổ.
  - **Bóng tiếp xúc cực mỏng không độ lún (No Sinking - Thin Flat Contact Shadow)**: Vì bề mặt siêu cứng nên sản phẩm nằm vững vàng, TUYỆT ĐỐI KHÔNG CÓ ĐỘ LÚN (no indentation/no sinking). Sản phẩm phải nằm ngay ngắn trên bề mặt phẳng. Bóng đổ tiếp xúc trực tiếp ngay sát đáy sản phẩm (contact shadow / ambient occlusion) cực kỳ mỏng, sắc nét ở kẽ chạm và loang mềm mại hòa tan ra ngoài theo hướng sáng studio.
  - **Hòa nhập màu sắc (Yellow bounce light)**: Ánh sáng từ sắc vàng ấm (#E4C590) của mặt nền sẽ hắt nhẹ lên chân sản phẩm để gắn kết chặt chẽ vào tấm nền một cách tự nhiên.`;
  } else if (text.includes("đá") || text.includes("marble") || text.includes("xi măng") || text.includes("cement") || text.includes("bê tông") || text.includes("cát vàng") || text.includes("sandstone")) {
    materialType = "bàn đá sandstone phẳng cứng cáp màu cát vàng (sandy sandstone tabletop)";
    physicsRules = `
  - **Tấm nền phẳng cứng hoàn hảo, phẳng lặng tuyệt đối (Flat & Solid Surface)**: Mặt nền là một tấm đá phẳng cứng cáp màu cát vàng dệt hạt li ti sẫm màu đan xen như sandstone dệt sợi mịn. Bề mặt hoàn toàn phẳng phẳng lặng 100%, đồng nhất từ giữa ra rìa, TUYỆT ĐỐI không bị lún xuống, không có vết lõm, không có đường viền hay mảng ranh giới hình hộp vuông/chữ nhật ở giữa ảnh. Nền cát mộc mạc trải rộng liền mạch hoàn hảo suốt khung hình.
  - **Bóng tiếp xúc cực mỏng không độ lún (No Sinking - Thin Flat Contact Shadow)**: Vì bề mặt siêu cứng nên sản phẩm nằm vững vàng, TUYỆT ĐỐI KHÔNG CÓ ĐỘ LÚN (no indentation/no sinking). Sản phẩm phải nằm ngay ngắn trên bề mặt phẳng. Bóng đổ tiếp xúc trực tiếp ngay sát đáy sản phẩm (contact shadow / ambient occlusion) cực kỳ mỏng, sắc nét ở kẽ chạm và loang mềm mại hòa tan ra ngoài theo hướng sáng studio.
  - **Hòa nhập sắc thái màu (Beige bounce light)**: Ánh sáng ấm áp từ màu cát vàng của mặt nền sẽ phản xạ phản hồi nhẹ hắt lên chân sản phẩm, giúp sản phẩm gắn kết chặt chẽ vào tấm nền mà không bị viền cắt sáng giả tạo.`;
  } else if (text.includes("rơm") || text.includes("straw") || text.includes("nông sản")) {
    materialType = "sợi rơm khô (dry straw pile)";
    physicsRules = `
  - **Lún sâu ngẫu nhiên (Physical Weight Simulation)**: Do rơm khô là đống xốp dầy, sản phẩm phải lún chìm nhẹ vào trong các sợi rơm, một vài cọng rơm mộc mạc ôm cong quanh chân đế sản phẩm.
  - **Bóng đổ tán xạ phức tạp (Scattered Complex Shadows)**: Ánh sáng đi xuyên qua các lớp rơm khô chồng chéo tạo bóng đổ nhỏ li ti đan xen ngẫu nhiên, không tạo một mảng bóng phẳng màu đen duy nhất.
  - **Phản xạ vàng óng**: Sắc vàng của rơm hắt nhẹ dải màu ấm áp sáp lên toàn bộ thân sản phẩm để có độ hòa nhập tối đa.`;
  } else if (text.includes("studio") || text.includes("màu trơn") || text.includes("phông nền") || text.includes("cát mờ") || text.includes("hạt cát") || text.includes("sần nhẹ")) {
    materialType = "vô cực studio nhám mịn (matte studio backdrop)";
    physicsRules = `
  - **Khuếch tán mịn màng (Soft Diffused Lighting)**: Ánh sáng studio khuếch tán cực rộng tạo hiệu ứng chuyển màu (gradient) hoàn hảo trên phông nền phẳng. Bề mặt nhám mờ hấp thụ và khuếch tán ánh sáng đều, không tạo vệt bóng sáng giả tạo.
  - **Bóng tiếp xúc định vị (Fine Contact Shadow)**: Tạo bóng tiếp xúc siêu mỏng, siêu nhẹ bên dưới chân để khóa sản phẩm xuống sàn studio phẳng lặng, giữ cho sản phẩm không bị bồng bềnh hay lơ lửng một cách phi thực tế.`;
  }

  let finalStylePrompt = styleText;
  if (materialType && physicsRules) {
    finalStylePrompt = `${styleText}\n\n[Hệ thống Prompt Builder Thông Minh - Tự động nhận diện vật liệu: ${materialType}]:\n- **ĐẶC ĐIỂM CHẤT LIỆU**: Bề mặt nền mới được nhận diện là một lớp vật liệu thực tế. Bạn PHẢI áp dụng các đặc điểm vật lý ánh sáng sau đây để sản phẩm ăn nhập tuyệt đối:\n${physicsRules}`;
  } else {
    finalStylePrompt = `${styleText}

* **QUY TẮC VẬT LÝ ÁNH SÁNG CHUNG (GENERAL PHYSICS BLENDING):**
  - **Bóng tiếp xúc mềm mại (Soft Contact Shadow)**: Luôn tạo bóng tiếp xúc mềm mại, dịu nhẹ sát đáy sản phẩm ở điểm chạm với mặt nền. Tuyệt đối không tạo bóng đen kịt tách rời hay để sản phẩm bay bổng giữa không trung.
  - **Tương tác ánh sáng**: Góc ánh sáng và độ bão hòa màu sắc của sản phẩm phải hòa quyện nhất quán với nền mới, có ánh sáng dội từ nền hắt nhẹ lên phần chân của sản phẩm (color bleeding) để tạo độ gắn kết thực tế.`;
  }

  if (lightingPreset && lightingPreset !== "default") {
    let presetText = "";
    if (lightingPreset === "bright_studio") {
      presetText = `\n\n* **PRESET ÁNH SÁNG ĐƯỢC CHỌN: STUDIO SÁNG (BRIGHT STUDIO)**
  - **MÔ PHỎNG ÁNH SÁNG**: Ánh sáng phòng studio màu trắng sáng rực rỡ, phân bổ vô cùng đồng đều từ nhiều góc khác nhau (high-key soft diffused light), làm nổi bật chi tiết sản phẩm rõ nét, không bị tối mờ hay tương phản quá gắt.
  - **BÓNG ĐỔ VẬT LÝ**: Tạo phần bóng đổ tiếp xúc (contact shadow / ambient occlusion) mỏng nhẹ, cực kỳ mượt mạc, lan tỏa cực mịn và êm dịu bên dưới chân đáy sản phẩm để khóa sản phẩm nằm vững chãi trên bề mặt nền.`;
    } else if (lightingPreset === "natural_sunlight") {
      presetText = `\n\n* **PRESET ÁNH SÁNG ĐƯỢC CHỌN: NẮNG TỰ NHIÊN (NATURAL SUNLIGHT)**
  - **MÔ PHỎNG ÁNH SÁNG**: Ánh nắng ban ngày tự nhiên ngoài trời rực rỡ, ấm áp, chiếu xiên chếch từ một phía cụ thể (khoảng góc 45 độ), tạo nên các dải sáng vàng óng ả và phản chiếu dịu nhẹ trên bề mặt sản phẩm.
  - **BÓNG ĐỔ VẬT LÝ**: Đổ bóng chính (cast shadow) mềm mịn kéo nhẹ xiên sang một phía theo hướng của nguồn nắng, chuyển tiếp loãng tinh tế, kết hợp bóng tiếp xúc (contact shadow) mỏng, đậm màu sắc nét ở kẽ chạm sát đáy sản phẩm với sàn nền.`;
    } else if (lightingPreset === "minimalist") {
      presetText = `\n\n* **PRESET ÁNH SÁNG ĐƯỢC CHỌN: ÁNH SÁNG TỐI GIẢN (MINIMALIST LIGHTING)**
  - **MÔ PHỎNG ÁNH SÁNG**: Ánh sáng râm mát hoàn toàn khuếch tán (soft diffused overcast ambient light), triệt tiêu hoàn toàn độ tương phản gắt. Tuyệt đối không có vệt nắng chói hay bóng đổ đen đậm dải dài giả tạo.
  - **BÓNG ĐỔ VẬT LÝ**: Chỉ xuất hiện bóng tiếp xúc (ambient occlusion / contact shadow) siêu mỏng, rất nhạt màu và loãng nhẹ ôm sát chân tiếp giáp của đáy sản phẩm, mang lại chiều sâu dịu mát và tự nhiên nhất.`;
    }
    
    if (presetText) {
      finalStylePrompt += presetText;
    }
  }

  return finalStylePrompt;
};

const PROMPT_TEMPLATE_REMOVE_BACKGROUND = `**YÊU CẦU: TÁCH NỀN CHÍNH XÁC.**

Nhiệm vụ của bạn là một chuyên gia tách nền (background removal) siêu hạng.

**BƯỚC 1: PHÂN TÍCH VÀ XÁC ĐỊNH ĐỐI TƯỢNG**
*   Quét ảnh gốc và xác định **TẤT CẢ** các vật thể nhân tạo được trưng bày. Đây là "sản phẩm".
*   Mục tiêu là giữ lại toàn bộ sản phẩm và loại bỏ hoàn toàn mọi thứ khác.

**BƯỚC 2: QUY TẮC TÁCH NỀN**
*   **1. BẢO TOÀN PIXEL SẢN PHẨM**: Toàn bộ dữ liệu pixel, hình dạng, chi tiết nhỏ nhất (như sợi lưới, cạnh sắc) của sản phẩm phải được giữ lại y hệt. Không được làm mờ, làm mịn hay cắt xén vào sản phẩm.
*   **2. XÓA SẠCH NỀN**: Mọi pixel không thuộc về sản phẩm phải được xóa bỏ và thay thế bằng nền trong suốt.
*   **3. KẾT QUẢ ĐẦU RA**: Ảnh cuối cùng **BẮT BUỘC** phải là định dạng PNG với kênh alpha (trong suốt). Không được có bất kỳ màu nền nào, kể cả màu trắng.

**Tóm lại**: Chỉ giữ lại sản phẩm, xóa mọi thứ khác, và xuất ra file PNG với nền trong suốt hoàn toàn.`;

const PROMPT_TEMPLATE_ADD_SHADOW = `**YÊU CẦU: THÊM BÓNG ĐỔ TINH TẾ.**
Nhiệm vụ của bạn là một chuyên gia ánh sáng.
**ĐẦU VÀO**: Một ảnh sản phẩm có nền trong suốt (định dạng PNG).
**YÊU CẦU**:
1.  **GIỮ NGUYÊN SẢN PHẨM**: Toàn bộ pixel của sản phẩm phải được giữ lại y hệt. Không được thay đổi màu sắc, hình dạng, hay kết cấu.
2.  **TẠO BÓNG ĐỔ**: Dựa vào hình dạng của sản phẩm, tạo ra một bóng đổ mềm mại, chân thực trên một mặt phẳng vô hình ngay bên dưới sản phẩm. Giả sử nguồn sáng đến từ phía trên, hơi lệch về bên trái.
3.  **ĐỘ TỰ NHIÊN**: Bóng đổ phải có độ mờ và đậm nhạt tự nhiên, đậm hơn ở gần điểm tiếp xúc và nhạt dần ra xa.
4.  **ĐẦU RA**: Ảnh cuối cùng **BẮT BUỘC** phải là định dạng PNG, chứa sản phẩm gốc và bóng đổ mới trên nền trong suốt hoàn toàn. Không được thêm bất kỳ màu nền nào.`;

const PROMPT_TEMPLATE_AUTO_CENTER = `**YÊU CẦU: CẮT VÀ CANH GIỮA SẢN PHẨM.**
Nhiệm vụ của bạn là một người biên tập ảnh chuyên nghiệp.
**ĐẦU VÀO**: Một ảnh sản phẩm.
**YÊU CẦU**:
1.  **XÁC ĐỊNH SẢN PHẨM**: Tìm đối tượng chính trong ảnh.
2.  **CẮT ẢNH**: Cắt lại khung hình sao cho đối tượng chính nằm chính xác ở trung tâm.
3.  **GIỮ NGUYÊN TỶ LỆ**: Khung hình mới sau khi cắt **PHẢI** giữ nguyên tỷ lệ khung hình (aspect ratio) của ảnh gốc.
4.  **TỐI ƯU KHOẢNG TRỐNG**: Cắt càng ít càng tốt, chỉ đủ để canh giữa sản phẩm một cách hoàn hảo. Đảm bảo có một khoảng trống hợp lý xung quanh sản phẩm.
5.  **ĐẦU RA**: Trả về hình ảnh đã được cắt và canh giữa.`;

const PROMPT_TEMPLATE_REMOVE_WATERMARK = `**YÊU CẦU: XÓA SẠCH ĐỐI TƯỢNG KHÔNG MONG MUỐN.**

Nhiệm vụ của bạn là một chuyên gia phục chế ảnh kỹ thuật số (photo retoucher).

**ĐẦU VÀO**: Một ảnh sản phẩm có thể chứa logo, watermark, số điện thoại, hoặc các dòng chữ không mong muốn.

**YÊU CẦU**:
1.  **XÁC ĐỊNH YẾU TỐ CẦN XÓA**: Quét toàn bộ ảnh và xác định tất cả các yếu tố là logo, watermark, số điện thoại, hoặc văn bản không phải là một phần không thể thiếu của sản phẩm chính.
2.  **XÓA BỎ VÀ LẤP ĐẦY (INPAINTING)**:
    *   Loại bỏ hoàn toàn các yếu tố đã xác định.
    *   Sử dụng kỹ thuật inpainting thông minh, lấp đầy các vùng vừa xóa bằng cách tái tạo lại kết cấu, màu sắc và ánh sáng từ các pixel xung quanh một cách liền mạch.
    *   Kết quả phải trông hoàn toàn tự nhiên, như thể các yếu tố đó chưa từng tồn tại.
3.  **BẢO TOÀN SẢN PHẨM**: **KHÔNG** được thay đổi, chỉnh sửa hay làm biến dạng sản phẩm chính. Chỉ tập trung vào việc xóa các yếu tố thừa.
4.  **ĐẦU RA**: Trả về hình ảnh gốc đã được làm sạch, giữ nguyên chất lượng và kích thước.`;

const PROMPT_TEMPLATE_REMOVE_CARD = `**YÊU CẦU: XÓA SẠCH HOÀN TOÀN CARD (DANH THIẾP) TRONG ẢNH.**

Nhiệm vụ của bạn là một chuyên gia phục chế ảnh kỹ thuật số (photo retoucher / inpainting expert).

**ĐẦU VÀO**: Một ảnh sản phẩm có chứa một chiếc card (danh thiếp/card giấy/business card, ví dụ như danh thiếp "Thanh Hà" hoặc các loại card tương tự đặt gần sản phẩm).

**YÊU CẦU**:
1.  **XÁC ĐỊNH CARD CẦN XÓA**: Quét toàn bộ ảnh, định vị vị trí của chiếc card (danh thiếp quảng cáo/card giấy giới thiệu sản phẩm, ví dụ: card có tên "Thanh Hà", số điện thoại, mã QR hoặc các card quảng cáo giấy khác).
2.  **XÓA SẠCH HOÀN TOÀN**:
    *   Xóa bỏ hoàn toàn chiếc card giấy đó khỏi bức ảnh mà không để lại bất kỳ vết tích hay đường viền nào.
    *   Sử dụng kỹ thuật inpainting thông minh để bù đắp, lấp đầy khoảng trống vừa xóa bằng cách tái tạo hoàn hảo bề mặt bối cảnh nền bên dưới (như thảm cỏ xanh, khăn trải bàn dã ngoại họa tiết caro, bàn gỗ mộc, rơm khô hoặc phông nền studio) một cách liền mạch, mượt mà và tự nhiên nhất.
    *   Kết quả phải trông hoàn hảo như thể chiếc card đó chưa từng tồn tại và chưa bao giờ xuất hiện trong bức ảnh.
3.  **BẢO TOÀN SẢN PHẨM VÀ BỐ CỤC CHÍNH**:
    *   Tuyệt đối **KHÔNG** được làm biến dạng, dịch chuyển hay thay đổi chi tiết, hình dáng và kết cấu của sản phẩm chính (như quả bưởi da xanh, túi lưới, trái cây hay các vật thể chính khác).
    *   Giữ nguyên toàn bộ bối cảnh xung quanh và các vật dụng trang trí khác nếu có.
4.  **ĐẦU RA**: Trả về hình ảnh đã được làm sạch hoàn toàn vết tích của card, giữ nguyên chất lượng, phối cảnh và kích thước ảnh gốc.`;

const PROMPT_TEMPLATE_EXPAND_TO_SQUARE_1_1 = `**YÊU CẦU: CHUYỂN ĐỔI ẢNH SANG TỶ LỆ VUÔNG 1:1 LIỀN MẠCH TUYỆT ĐỐI.**

Hãy chuyển đổi bức ảnh gốc thành ảnh vuông tỷ lệ 1:1 bằng cách mở rộng phần nền trống xung quanh (outpainting).

**HƯỚNG DẪN QUAN TRỌNG ĐỂ ĐẢM BẢO ẢNH LIỀN MẠCH NHƯ MỘT THỂ THỐNG NHẤT:**
1. **KHÔNG CƯỠNG ÉP ĐƯA SẢN PHẨM RA GIỮA (TUYỆT ĐỐI KHÔNG ÉP SẢN PHẨM RA GIỮA KHUNG HÌNH)**:
   * Giữ nguyên vị trí ban đầu của sản phẩm và bàn tay người cầm ở sát góc dưới hoặc sát mép dưới y hệt như trong ảnh gốc.
   * Không dịch chuyển sản phẩm hay bàn tay lên trên hay ra giữa. Nếu chúng đang ở góc dưới, hãy để chúng nằm im ở góc dưới của khung hình 1:1 mới.
2. **CHỈ MỞ RỘNG VỀ HƯỚNG CÓ NỀN TRỐNG (VÍ DỤ: MỞ RỘNG LÊN TRÊN/SANG BÊN)**:
   * Giữ cố định góc/mép dưới chứa người và sản phẩm. Chỉ đắp thêm, kéo dài phông nền trống lên phía trên (hoặc sang bên hướng trống) để hoàn thành khung hình vuông 1:1.
   * Tuyệt đối không tự suy diễn hay vẽ thêm bất cứ chi tiết nào bên dưới tay người cầm hay đáy sản phẩm.
3. **LIỀN MẠCH VÀ ĐỒNG NHẤT GRADIENT (ABSOLUTE SEAMLESSNESS)**:
   * Phần nền mới mở rộng phải hòa trộn liền mạch 100% với nền gốc. Không được để lộ bất kỳ đường cắt, vệt nối, hay sự lệch màu nào.
   * Đồng bộ tuyệt đối về dải chuyển màu (gradient), ánh sáng, bóng đổ và độ nhòe (bokeh) từ nền gốc sang vùng nền mới để ảnh trông như một thể thống nhất hoàn chỉnh.`;

const PROMPT_TEMPLATE_ENHANCE_RENDER = `**YÊU CẦU: CẢI THIỆN RENDER & ÁNH SÁNG THỰC TẾ (REALISTIC RENDER & PHOTO ENHANCEMENT)**

Nhiệm vụ của bạn là một chuyên gia hiệu chỉnh ánh sáng, chất liệu và phục chế ảnh 3D/CGI thành ảnh chụp đời thực (photo-realism remastering).

**ĐẦU VÀO**: Một hình ảnh (có thể là ảnh ghép bị giả giả, ảnh render 3D kiến trúc, nội thất, hoặc ảnh sản phẩm trông bị 'nhựa' hay thiếu tự nhiên).

**NHIỆM VỤ CHI TIẾT VÀ BẮT BUỘC**:
1.  **PHÂN TÍCH TOÀN DIỆN**:
    - Nhận diện các chi tiết trông bị 'nhựa', phẳng lì, thiếu chi tiết bề mặt hoặc có ánh sáng/bóng đổ phi lý, giả tạo.
    - Nhận diện các lỗi ghép ảnh như viền cắt sắc lẹm, không có màu phản hồi (color bleeding), hoặc thiếu bóng tiếp xúc (contact shadows).
2.  **HIỆU CHỈNH CHẤT LIỆU & CHI TIẾT BỀ MẶT (MATERIAL REMASTER)**:
    - Tái tạo kết cấu vật lý chân thật cho các bề mặt (ví dụ: làm nổi rõ vân gỗ mộc, thêm độ sần nhẹ cho xi măng/đá, sợi vải thô, vết xước mịn tự nhiên trên kim loại).
    - Triệt tiêu hoàn toàn cảm giác 'nhựa' bóng bẩy, đơn điệu của ảnh render 3D bằng cách thêm chi tiết bề mặt (surface micro-textures) và độ nhiễu hạt nhẹ của cảm biến máy ảnh (camera sensor grain).
3.  **HIỆU CHỈNH ÁNH SÁNG & BÓNG ĐỔ VẬT LÝ (PHYSICS-BASED LIGHTING)**:
    - Đồng bộ hướng chiếu sáng tổng thể. Tạo các vùng sáng (highlights) và vùng tối (shadows) mượt mà có chiều sâu.
    - Bổ sung **Bóng tiếp xúc (contact shadow / ambient occlusion)** sẫm màu rõ nét trực tiếp bên dưới chân đáy các vật thể đặt trên sàn, mặt bàn, bãi cỏ để khóa chặt chúng vào không gian vật lý, triệt tiêu cảm giác 'bồng bềnh' hay ghép đè giả tạo.
    - Thực hiện **Phản xạ màu (color bleeding)** tinh tế: màu sắc của môi trường (như cỏ xanh, mặt bàn gỗ ấm) hắt nhẹ lên chân các vật thể xung quanh.
4.  **CÂN BẰNG MÀU SẮC & KHÔNG KHÍ (COLOR GRADING & CINEMATIC AMBIENCE)**:
    - Chỉnh sửa dải màu (color grading) trở nên hài hòa, tự nhiên, sang trọng và có chiều sâu điện ảnh.
    - Làm dịu các mảng màu quá bão hòa (oversaturated) hoặc chói gắt vô lý của ảnh CGI hay ảnh ghép vụng về.
5.  **BẢO TOÀN BỐ CỤC**:
    - Giữ nguyên 100% bố cục, vị trí các đối tượng, cấu trúc kiến trúc hoặc hình dạng sản phẩm chính từ ảnh gốc. Không tự ý thay đổi kết cấu công trình hay di dời các vật phẩm chính.

**ĐẦU RA**: Trả về bức ảnh đã được phục chế, cải thiện hoàn toàn thành một bức ảnh chụp đời thực vô cùng tự nhiên, chân thật, màu sắc đẹp mắt và giàu chi tiết.`;

// Standalone Retouch (Utility Mode)
const PROMPT_TEMPLATE_STUDIO_RETOUCH = `**YÊU CẦU: CẢI THIỆN HÌNH ẢNH, SMART RETOUCH & STUDIO QUALITY CHUYÊN NGHIỆP.**

Nhiệm vụ của bạn là nhận diện thông minh, chỉnh sửa khuyết điểm (retouch), và tối ưu hóa hình ảnh sản phẩm quảng cáo thương mại cao cấp.

**YÊU CẦU CHI TIẾT BẮT BUỘC:**
1.  **NHẬN DIỆN THÔNG MINH & LÀM SẠCH VẾT XẤU (SMART RETOUCH, DUST, FINGERPRINT & MARKS CLEANUP)**:
    - Tự động nhận diện thông minh và **xóa sạch hoàn toàn các vết vân tay (fingerprints), vết lạ dính bám dính trên sản phẩm (strange marks, smudges)**, hạt bụi, vết nhòe bẩn, dấu tay, sợi tơ, vết xước, vết móp hoặc các lỗi nhỏ không mong muốn trên sản phẩm cũng như da người cầm.
    - **XÓA VẾT RỈ SÉT TRÊN KIM LOẠI (REMOVE RUST FROM METAL)**: Nếu sản phẩm hoặc các chi tiết đi kèm có sử dụng vật liệu dạng kim loại (như sắt, thép, đồng, mạ crôm, v.v.) bị hoen ố, rỉ sét (rust) hay xỉn màu, hãy nhận diện thông minh và xử lý tẩy sạch hoàn toàn các vết rỉ sét đó. Khôi phục lại bề mặt kim loại phẳng mịn, sáng bóng, sạch sẽ, mới đẹp tinh tươm như mới xuất xưởng mà vẫn giữ nguyên tính chất phản xạ ánh sáng (metallic reflection) nguyên bản.
    - Tẩy sạch hoàn hảo để sản phẩm trông tinh tươm, sạch sẽ và mới nguyên bản như sản phẩm cao cấp vừa ra lò.
    - **BẢO TOÀN TUYỆT ĐỐI CHI TIẾT KẾT CẤU GỐC (PRESERVE ORIGINAL TEXTURE)**: Làm mịn bề mặt sản phẩm nhưng PHẢI giữ nguyên 100% chi tiết chất liệu đặc trưng (độ nhám vỏ trái cây, vân gỗ, vân da, chất liệu nilon bóng loáng, thớ vải, v.v.). Tuyệt đối không được làm mờ phẳng lì hay mất đi kết cấu chân thực vốn có.
2.  **CẢI THIỆN MÀU SẮC, SẮC NÉT & KHỬ BÓNG CHÓI CHO SẢN PHẨM BÓNG (COLOR, SHARPNESS & ANTI-GLARE)**:
    - **KHỬ BÓNG CHÓI CHO SẢN PHẨM BÓNG (ELIMINATE HARSH GLARE/REFLECTIONS)**: Với các sản phẩm có chất liệu dạng bóng (như nhựa bóng, thủy tinh, chai nước trong suốt, kim loại, bề mặt phủ sơn bóng, v.v.), hãy tự động khử các mảng bóng chói gắt, giảm bớt vệt lóa sáng lấp lánh cường độ mạnh (harsh glare, hot spots) và triệt tiêu các phản chiếu dính vết lạ gây xao nhãng. Thay thế chúng bằng các dải highlight dịu nhẹ, chuyển tiếp mượt mà, chuyên nghiệp chuẩn ánh sáng studio cao cấp mà vẫn bảo toàn hoàn hảo độ bóng bảy sang trọng nguyên bản.
    - **XỬ LÝ MÀU ĐEN CHUẨN (TRUE BLACKS)**: Nếu trong ảnh có bất kỳ chi tiết màu đen, vùng tối, bóng râm hay phông nền đen/tối nào, hãy điều chỉnh để chúng đạt sắc độ đen chuẩn, sâu thẳm, đậm đà và nguyên bản (deep rich black / pure black). Tuyệt đối không để bị xám mờ, bạc màu hoặc nhiễu sáng (noise).
    - Điều chỉnh dải màu sắc tổng thể trở nên sống động, tăng cường độ tương phản và độ sắc nét (sharpness) biên của sản phẩm để nổi bật các góc cạnh tinh xảo.
3.  **CHỈNH SỬA PHÔNG NỀN STUDIO CHUYÊN NGHIỆP**:
    - Chỉnh sửa phông nền xung quanh (màu nền, mặt phẳng bàn) để có ánh sáng chuyển tiếp mượt mà, đồng bộ và làm nổi bật hoàn hảo sản phẩm.
    - **ĐẶC BIỆT VỀ NỀN TRẮNG**: Nếu phông nền gốc là nền trắng hoặc gần trắng (off-white, xám nhạt, phông studio trắng), hãy xử lý làm sạch hoàn toàn các bóng mờ không mong muốn, vết ố, hạt bụi bẩn hoặc vết nhăn trên phông nền, chuyển đổi nó thành một màu trắng tinh khiết hoàn hảo, sáng sủa, sạch sẽ tuyệt đối và đồng nhất như chụp trong studio chuyên nghiệp (#FFFFFF), đồng thời giữ lại bóng đổ tiếp xúc (contact shadow) tự nhiên bên dưới chân sản phẩm để không bị cảm giác bay lơ lửng.
4.  **CHỈNH SÁNG MÀU DA NGƯỜI (PREMIUM SKIN RETOUCHING TO BRIGHT EUROPEAN TONE)**:
    - Nếu trong ảnh có xuất hiện bàn tay, cánh tay hoặc bất kỳ vùng da người nào đang cầm hoặc tiếp xúc với sản phẩm:
      - Chỉnh sửa làm mịn màng da tay một cách tự nhiên nhất, xóa bỏ các nốt mụn, sẹo, thâm hay nếp nhăn thô ráp.
      - **Đặc biệt**: Điều chỉnh tông màu da (skin tone) sáng lên rạng rỡ, trắng mịn màng và sang trọng như màu da châu Âu (bright, glowing European skin tone).
      - Đảm bảo giữ nguyên cấu trúc giải phẫu sinh học của bàn tay, các ngón tay và móng tay, tuyệt đối không làm dị dạng, kéo dài hay vẽ thừa/thiếu ngón.
5.  **ĐỒNG BỘ MÀU SẮC & SẮC ĐỘ GIỮA CÁC SẢN PHẨM (SESSION COLOR & LIGHTING CONSISTENCY)**:
    - Đảm bảo tính đồng bộ hoàn hảo về màu sắc, độ sáng, độ bão hòa, tông màu và sắc độ giữa các hình ảnh sản phẩm trong cùng một phiên làm việc.
    - Toàn bộ các ảnh sau khi cải thiện phải mang lại cảm giác nhất quán tuyệt đối, như thể tất cả sản phẩm đều được đặt chụp trong cùng một không gian Studio duy nhất với cùng một hệ thống setup ánh sáng Studio cao cấp, chất lượng cao và đồng bộ 100%.
6.  **BẢO TOÀN VÀ LÀM RÕ CHỮ TRÊN SẢN PHẨM (PRESERVE & ENHANCE PRODUCT TEXT)**:
    - **TUYỆT ĐỐI KHÔNG THAY ĐỔI CHỮ**: Không được phép thay đổi, xuyên tạc, viết sai lệch hay làm biến dạng bất kỳ chữ viết, con số, nhãn mác, tem niêm phong hay logo nào của sản phẩm gốc.
    - **LÀM RÕ RÀNG VÀ CHUẨN XÁC CHỮ (TEXT LEGIBILITY & ACCURATE DIAGNOSIS)**: Nhận diện thông minh và chẩn đoán chính xác nội dung các chữ viết ban đầu. Chỉ được phép tinh chỉnh làm sắc nét, rõ ràng và dễ đọc hơn các nét chữ hiện có. Đảm bảo giữ đúng chính tả, font chữ và hình thái ban đầu của từng ký tự hay chữ cái một cách chuẩn xác tuyệt đối.

**Tóm lại**: Biến bức ảnh gốc thành một tác phẩm nghệ thuật quảng cáo sắc nét, màu sắc studio sang trọng đồng bộ, da người sáng mịn màng chuẩn châu Âu, màu đen sâu thẳm chân thực, chữ viết sắc sảo dễ đọc mà không bị thay đổi, sản phẩm hoàn hảo không tì vết mà vẫn giữ nguyên kết cấu chân thực gốc.`;

// Retouch option used alongside background replacement or decor workflows
const PROMPT_TEMPLATE_STUDIO_RETOUCH_WITH_BACKGROUND = `**YÊU CẦU BỔ SUNG: RETOUCH & CẢI THIỆN CHẤT LƯỢNG SẢN PHẨM TRONG BỐI CẢNH NỀN MỚI:**

1. **BẮT BUỘC THAY NỀN THEO BỐI CẢNH MỚI ĐÃ YÊU CẦU**:
   - Bạn BẮT BUỘC phải thay thế hoàn toàn nền cũ bằng bối cảnh nền mới đã mô tả chi tiết ở các phần trên. TUYỆT ĐỐI KHÔNG giữ lại hay chỉnh sửa phông nền gốc của ảnh.

2. **SMART RETOUCH SẢN PHẨM & TAY CẦM TRONG BỐI CẢNH NỀN MỚI**:
   - **XÓA BỤI BẨN, VÂN TAY, MÓP XƯỚC & RỈ SÉT**: Tự động nhận diện và làm sạch các vết vân tay, vết bẩn, dấu tay, xước móp và các vết rỉ sét/xỉn màu trên sản phẩm kim loại, khôi phục bề mặt sản phẩm sáng đẹp tinh tươm như mới xuất xưởng.
   - **BẢO TOÀN CHI TIẾT GỐC & CHỮ VIẾT/LOGO**: Giữ nguyên kết cấu đặc trưng (vân gỗ, thớ vải, vỏ trái cây, nilon) và làm rõ nét chữ, logo, tem mác trên sản phẩm mà không làm sai lệch hay đổi chữ.
   - **KHỬ BÓNG CHÓI GẮT & XỬ LÝ MÀU ĐEN**: Khử các mảng bóng chói gắt (harsh glare) trên sản phẩm bóng/nhựa/thủy tinh, thay bằng highlight mượt dịu. Xử lý các chi tiết màu đen đạt sắc độ đen sâu thẳm (deep rich black).
   - **RETOUCH DA TAY NGƯỜI (NẾU CÓ)**: Nếu có bàn tay/cánh tay cầm sản phẩm, retouch da tay sáng mịn rạng rỡ chuẩn tông màu da châu Âu, xóa nếp nhăn/vết thâm, giữ nguyên đúng số lượng ngón tay.
   - **ĐỘ SẮC NÉT & HOÀN THIỆN STUDIO**: Tăng cường độ tương phản, sắc nét góc cạnh sản phẩm và tạo bóng tiếp xúc (contact shadow) tự nhiên bên dưới chân sản phẩm để sản phẩm hòa nhập sang trọng, chân thực 100% vào bối cảnh nền MỚI.`;

const PROMPT_TEMPLATE = `**Nhiệm vụ: Thay nền sản phẩm chân thật tuyệt đối, bám sát và bảo toàn ảnh gốc.**

Bạn hãy giữ nguyên 100% hình dạng, màu sắc, bóng râm bản chất và chi tiết của sản phẩm chủ thể trong ảnh gốc (không làm biến dạng, méo mó, vẽ lại hay chỉnh sửa bất kỳ chi tiết nhỏ nào của sản phẩm).

Hãy ghép sản phẩm một cách chân thật nhất vào bối cảnh nền mới mô tả dưới đây:
"{promptStyle}"

**Yêu cầu quan trọng để tránh bị ảo, bám sát thực tế:**
- **ẢNH CHỤP ĐỜI THỰC (REAL RAW PHOTOGRAPH)**: Toàn bộ bức ảnh mới phải trông giống như một bức ảnh kỹ thuật số thực tế (chụp bằng điện thoại thông minh hoặc máy ảnh bán chuyên), có độ nhiễu hạt nhẹ của cảm biến (camera sensor grain / digital noise), dải tương phản động tự nhiên và dải màu thực tế. TUYỆT ĐỐI KHÔNG mang hơi hướng thiết kế 3D/CGI, không có bề mặt bóng bẩy nhân tạo sặc sỡ, không có hiệu ứng phát sáng mờ ảo kỳ quái (no glow/fantasy effects).
- **TUYỆT ĐỐI KHÔNG NHÂN BẢN / PHÁT SINH THÊM SẢN PHẨM (NO CLONING/DUPLICATION)**: Giữ nguyên chính xác số lượng, vị trí tuyệt đối và bố cục ban đầu của toàn bộ vật thể có trong ảnh gốc. CẤM TUYỆT ĐỐI việc sao chép chồng lớp, nhân đôi, tự phát vẽ thêm các cụm vật thể tương tự nằm đè lên nhau, hoặc phân tán các phiên bản thu nhỏ/biến thể của sản phẩm xung quanh bối cảnh. Mỗi vật thể từ ảnh gốc (kể cả tem nhãn, namecard, sợi nilon, dây buộc) chỉ được xuất hiện DUY NHẤT một lần đúng y hệt vị trí và góc độ ban đầu.
- **BẢO TỒN CHI TIẾT PHỤ TRỢ**: Không được vẽ bất kỳ vật thể hay bối cảnh nào đè lên, che lấp các yếu tố phụ trợ đi kèm trong ảnh gốc như namecard (danh thiếp), hộp đựng, hoặc các bó dây đi kèm. Phải giữ các yếu tố đó sạch sẽ, không bị biến dạng hay bị các chi tiết khác chồng chéo lên.
- **ĐỒNG NHẤT PHỐI CẢNH (PERSPECTIVE MATCHING)**: Tự động tính toán hướng camera và độ nghiêng mặt bàn nâng đỡ/mặt nền của bối cảnh mới khớp chính xác 100% với góc chụp thực tế dốc, thẳng, nghiêng hay từ trên cao dốc xuống của sản phẩm gốc để tránh cảm giác bị lệch hoặc bay bổng về bố cục không gian.
- **ĐẶT CHÂN THỰC TRÊN MẶT ĐẤT**: Đặt sản phẩm tiếp xúc vững chãi trên bề mặt nâng đỡ mới, không lơ lửng hay bay giữa không trung.
- **BÓNG ĐỔ VÀ ÁNH SÁNG ĐỒNG BỘ**: Ánh sáng của bối cảnh mới phải rọi đều lên sản phẩm tương tự góc chiếu sáng thực trong không gian. Tạo bóng đổ êm dịu, tán xạ tự nhiên và bóng tiếp xúc (contact shadow) trực tiếp siêu mỏng ở điểm chạm giữa đáy sản phẩm và mặt bàn để định vị vững chắc sản phẩm vào không khí đời thực.

{decorationsPrompt}

{referencePromptSection}

Hãy luôn giữ nguyên tỷ lệ khung hình (aspect ratio) của ảnh gốc.`;

const PROMPT_TEMPLATE_WITH_STYLE_IMAGE = `**Nhiệm vụ: Thay nền theo phong cách của ảnh tham chiếu kết hợp mô tả bối cảnh, bảo toàn ảnh gốc tuyệt đối.**

Bạn hãy giữ nguyên 100% hình dạng, màu sắc, bóng râm bản chất và chi tiết của sản phẩm chủ thể trong ảnh gốc (không làm biến dạng, vẽ lại hay chỉnh sửa bất kỳ chi tiết nào của sản phẩm).

Hãy thay thế toàn bộ nền cũ bằng một bối cảnh nền mới lấy cảm hứng nghệ thuật từ ảnh phong cách được cung cấp (về ánh sáng, tông màu, không khí và kết cấu).{styleDescriptionSection}

**Yêu cầu quan trọng để tránh bị ảo, bám sát thực tế:**
- **ẢNH CHỤP ĐỜI THỰC (REAL RAW PHOTOGRAPH)**: Đảm bảo nền mới kết hợp mượt mà với sản phẩm với các kết cấu vật lý chân thực (vân gỗ mộc, kim loại mờ, bãi cỏ phẳng nhám). Tuyệt đối không có hiệu ứng CGI bóng bẩy, không ánh sáng loe kỳ lạ hay nét vẽ vector nhân tạo.
- **TUYỆT ĐỐI KHÔNG NHÂN BẢN / PHÁT SINH THÊM SẢN PHẨM (NO CLONING/DUPLICATION)**: Giữ nguyên chính xác số lượng, vị trí tuyệt đối và bố cục ban đầu của toàn bộ vật thể có trong ảnh gốc. CẤM TUYỆT ĐỐI việc sao chép chồng lớp, nhân đôi, tự phát vẽ thêm các cụm vật thể tương tự nằm đè lên nhau, hoặc phân tán các phiên bản thu nhỏ/biến thể của sản phẩm xung quanh bối cảnh. Mỗi vật thể từ ảnh gốc (kể cả tem nhãn, namecard, sợi nilon, dây buộc) chỉ được xuất hiện DUY NHẤT một lần đúng y hệt vị trí và góc độ ban đầu.
- **BẢO TỒN CHI TIẾT PHỤ TRỢ**: Không được vẽ bất kỳ vật thể hay bối cảnh nào đè lên, che lấp các yếu tố phụ trợ đi kèm trong ảnh gốc như namecard (danh thiếp), hộp đựng, hoặc các bó dây đi kèm. Phải giữ các yếu tố đó sạch sẽ, không bị biến dạng hay bị các chi tiết khác chồng chéo lên.
- **TỰ ĐỘNG KHỚP PHỐI CẢNH**: Tự động điều chỉnh góc chụp và phối cảnh của bối cảnh nền mới khớp hoàn hảo với góc nghiêng, góc xoay hoặc góc từ trên cao nhìn dốc xuống của sản phẩm trong ảnh gốc để tạo sự đồng nhất chân thật.
- **BÓNG TIẾP XÚC**: Đặt sản phẩm nằm vững vàng trên bề mặt mới. Tạo bóng tiếp xúc (contact shadow) mềm mại, sẫm màu rõ nét ngay dưới chân sản phẩm để khóa chặt sản phẩm vào mặt sàn, tránh cảm giác bồng bềnh hay lỏng lẻo.

{decorationsPrompt}

{referencePromptSection}

Hãy luôn giữ nguyên tỷ lệ khung hình (aspect ratio) của ảnh gốc.`;

const PROMPT_TEMPLATE_SOLID_COLOR_STUDIO = `**Nhiệm vụ: Thay nền bằng phông studio màu chuyên nghiệp, bảo toàn ảnh gốc tuyệt đối.**

Bạn hãy giữ nguyên 100% hình dạng, màu sắc và chi tiết của sản phẩm chủ thể trong ảnh gốc (không làm biến dạng, vẽ lại hay chỉnh sửa bất kỳ chi tiết nào của sản phẩm).

Hãy thay thế toàn bộ nền cũ bằng phông nền studio màu trơn sau:
"{promptStyle}"

**Yêu cầu quan trọng:**
- Phông nền phẳng mịn màng, đồng nhất, không có nếp nhăn hay họa tiết thừa kỳ lạ.
- **TUYỆT ĐỐI KHÔNG NHÂN BẢN / PHÁT SINH THÊM SẢN PHẨM (NO CLONING/DUPLICATION)**: Giữ nguyên chính xác số lượng, vị trí tuyệt đối và bố cục ban đầu của toàn bộ vật thể có trong ảnh gốc. CẤM TUYỆT ĐỐI việc sao chép chồng lớp, nhân đôi, tự phát vẽ thêm các cụm vật thể tương tự nằm đè lên nhau. Mỗi vật thể từ ảnh gốc (kể cả tem nhãn, namecard, sợi nilon, dây buộc) chỉ được xuất hiện DUY NHẤT một lần đúng y hệt vị trí ban đầu.
- Mặt phẳng đặt đỡ sản phẩm phải điều chỉnh khớp hoàn hảo 100% với góc chụp dốc/nghiêng của sản phẩm gốc để tránh cảm giác sai phối cảnh không gian.
- Tạo bóng tiếp xúc (contact shadow) tự nhiên bên dưới chân sản phẩm tiếp giáp mặt sàn studio để tạo độ nặng lý thuyết, tránh cảm giác sản phẩm lơ lửng bồng bềnh.
- Độ dốc sáng mượt mà tự nhiên, không bị lòe loẹt hay biến sắc nhân tạo.

{decorationsPrompt}

{referencePromptSection}

Hãy luôn giữ nguyên tỷ lệ khung hình (aspect ratio) của ảnh gốc.`;

const PROMPT_PREFIX_CLEAN = `**Yêu cầu kép: Loại bỏ chi tiết thừa khỏi ảnh gốc trước khi thay nền.**

Trước khi xử lý bối cảnh mới, hãy loại bỏ hoàn toàn các yếu tố nếp nhăn nền cũ, cát bụi hoặc chữ thừa không mong muốn khỏi phôi ảnh, giữ sản phẩm chính sạch sẽ nguyên vẹn. Sau đó thực hiện yêu cầu sau:
---
`;

const PROMPT_TEMPLATE_ADD_DECOR_ONLY = `**Nhiệm vụ: Thêm vật thể trang trí (decor) vào ảnh gốc.**

Bạn hãy giữ nguyên 100% toàn bộ ảnh gốc (sản phẩm, nền cũ và các chi tiết ban đầu). Không thay đổi bất kỳ pixel nào của hình gốc.

Hãy chèn thêm các vật tư trang trí bổ sung vào ảnh một cách tự nhiên và có tính thẩm mỹ nghệ thuật cao:

{decorationsSection}

{referencePromptSection}

**Yêu cầu và cách sắp đặt:**
- Sắp đặt các vật thể decor xung quanh sản phẩm chính một cách cân đối, không che khuất các chi tiết quan trọng hay logo của sản phẩm chính.
- Tự động điều chỉnh kích thước, tỷ lệ, hướng xoay, và độ xoay nghiêng của các vật thể decor khớp tự nhiên với mặt sàn tiếp xúc và góc chụp của ảnh gốc.
- Tạo bóng đổ chân thực cho các vật thể decor mới lên bề mặt sẵn có, mờ nhạt tự nhiên theo đúng hướng sáng của ảnh gốc.
- Đồng bộ hóa độ mờ (độ sâu trường ảnh) nếu vật thể decor ở vùng hậu cảnh mờ.

Hãy luôn giữ nguyên tỷ lệ khung hình (aspect ratio) của ảnh gốc.`;

/**
 * Generates a new image.
 * @param base64ImageData The base64 encoded string of the original image.
 * @param mimeType The MIME type of the original image.
 * @param promptStyle A description of the new background style.
 * @param seed A seed for deterministic output.
 * @param decorations An array of strings describing decor items to add.
 * @param customDecorImages An array of image data for custom decor items.
 * @param referenceObjects An array of image data for reference objects.
 * @param referenceDescription A string describing the scale relationship.
 * @param shouldClean A boolean indicating if the image should be cleaned first.
 * @param workflow The type of operation: 'background' or 'decor'.
 * @param pickedColor An optional hex color string for the background.
 * @param styleImage An optional image to use as a style reference.
 * @returns A promise that resolves to the base64 encoded string of the generated image.
 */
export const generateImageWithNewBackground = async (
  base64ImageData: string,
  mimeType: string,
  promptStyle: string,
  seed: number,
  decorations: string[],
  customDecorImages: { data: string; mimeType: string }[],
  referenceObjects: { data: string; mimeType: string }[],
  referenceDescription: string,
  shouldClean: boolean,
  workflow: 'background' | 'decor',
  pickedColor?: string | null,
  styleImage?: { data: string; mimeType: string } | null,
  selectedModel?: string,
  aspectRatio?: string,
  imageSize?: string,
  lightingPreset?: string,
  shouldEnhanceAndRetouch?: boolean
): Promise<string> => {
  // Use gemini-3.1-flash-image for high-quality image generation and editing.
  // This is the latest and most capable image generation and editing model.
  const model = selectedModel || 'gemini-3.1-flash-image';
  const resolvedAspectRatio = promptStyle === "Chuyển ảnh sang 1:1 bảo toàn sản phẩm" ? "1:1" : aspectRatio;

  // Re-instantiate GoogleGenAI inside the function to ensure it uses the most up-to-date API key.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY });

  const parts: any[] = [
    {
      inlineData: {
        data: base64ImageData,
        mimeType: mimeType,
      },
    },
  ];

  // Add style image if it exists
  if (styleImage) {
    parts.push({
      inlineData: {
        data: styleImage.data,
        mimeType: styleImage.mimeType,
      },
    });
  }
  
  // Add custom decor images to the parts array so the model can see them
  for (const decorImage of customDecorImages) {
    parts.push({
      inlineData: {
        data: decorImage.data,
        mimeType: decorImage.mimeType,
      },
    });
  }
  
  // Add reference object images
  for (const refObject of referenceObjects) {
    parts.push({
      inlineData: {
        data: refObject.data,
        mimeType: refObject.mimeType,
      },
    });
  }


  let constructedPrompt: string;

  // --- Build Reference Objects Prompt ---
  let referencePromptSection = "";
  if (referenceObjects.length > 0 && referenceDescription) {
      referencePromptSection = `**QUAN TRỌNG - YÊU CẦU VỀ TỶ LỆ: TÍCH HỢP VẬT THỂ THAM CHIẾU.**
*   Bạn được cung cấp thêm ${referenceObjects.length} hình ảnh về "Vật thể tham chiếu" và một mô tả về mối quan hệ kích thước của chúng: "${referenceDescription}".
*   **NHIỆM VỤ CỐT LÕI**:
    1.  **XÁC ĐỊNH VẬT THAM CHIẾU**: Tìm các vật thể này trong các ảnh đầu vào (ngoài ảnh sản phẩm chính, ảnh phong cách, và ảnh decor).
    2.  **HIỂU MÔ TẢ KÍCH THƯỚC**: Đọc và hiểu mô tả để biết cách sử dụng các vật thể tham chiếu. Đây là chỉ dẫn quan trọng nhất về tỷ lệ.
    3.  **ĐIỀU CHỈNH TỶ LỆ (SCALING)**: Sử dụng vật thể tham chiếu làm mốc để điều chỉnh kích thước của "Đối tượng chủ thể" (sản phẩm) và các vật phẩm decor khác cho thật chính xác và đúng với thực tế. Kết quả cuối cùng PHẢI thể hiện đúng tỷ lệ như mô tả.
    4.  **SẮP ĐẶT MINH HỌA**: Đặt các vật thể tham chiếu vào trong cảnh một cách hợp lý để minh họa cho mô tả. Ví dụ, nếu mô tả là "đặt thước kẻ cạnh sản phẩm để cho thấy nó dài 30cm", bạn phải đặt thước kẻ ngay cạnh sản phẩm và điều chỉnh tỷ lệ của cả hai cho phù hợp.
    5.  **HÒA HỢP TOÀN DIỆN**: Các vật thể tham chiếu cũng phải tuân thủ nghiêm ngặt các quy tắc về hòa hợp ánh sáng, bóng đổ, và phối cảnh như các vật thể khác.`;
  }
  // --- End Build Reference Objects Prompt ---

  const utilityStylesMap: { [key: string]: string } = {
    "Xóa nền (Nền trong suốt)": PROMPT_TEMPLATE_REMOVE_BACKGROUND,
    "Thêm bóng đổ thực tế (cho ảnh nền trong suốt)": PROMPT_TEMPLATE_ADD_SHADOW,
    "Cắt và canh giữa sản phẩm": PROMPT_TEMPLATE_AUTO_CENTER,
    "Xóa logo, watermark, chữ": PROMPT_TEMPLATE_REMOVE_WATERMARK,
    "Chuyển ảnh sang 1:1 bảo toàn sản phẩm": PROMPT_TEMPLATE_EXPAND_TO_SQUARE_1_1,
    "Xóa card (danh thiếp) trong ảnh": PROMPT_TEMPLATE_REMOVE_CARD,
    "Cải thiện render & ánh sáng thực tế": PROMPT_TEMPLATE_ENHANCE_RENDER,
    "Cải thiện hình ảnh & Retouch Studio": PROMPT_TEMPLATE_STUDIO_RETOUCH,
  };

  if (utilityStylesMap[promptStyle] && workflow === 'background') {
    constructedPrompt = utilityStylesMap[promptStyle];
  } else {
    // --- Build Decorations Prompt ---
    let combinedDecorationsPrompt = "";
    let textDecorPrompt = "";
    if (decorations && decorations.length > 0) {
      const decorList = decorations.map((d) => `- ${d}`).join("\n");
      textDecorPrompt = `*   Danh sách vật phẩm trang trí mô tả bằng văn bản:\n${decorList}`;
    }

    let imageDecorPrompt = "";
    if (customDecorImages && customDecorImages.length > 0) {
        imageDecorPrompt = `*   **QUY TẮC GHÉP VÀO CẢNH CHO DECOR ĐƯỢC TẢI LÊN (BẮT BUỘC):**
    *   Bạn được cung cấp ${customDecorImages.length} hình ảnh chứa các vật phẩm trang trí (decor) thực tế do người dùng tải lên.
    *   **BÁM SÁT KIỂU DÁNG (SHAPE & STYLE FIDELITY)**: Bạn chỉ cần bám sát kiểu dáng, hình dáng (shape/style) chung của vật thể trang trí từ ảnh tải lên. **KHÔNG CẦN GIỐNG 100%** về mọi chi tiết nhỏ hay hoa văn chính xác. Hãy dựa trên mẫu đó để tự do vẽ lại (redraw) và tái tạo lại vật phẩm decor đó một cách sống động, đẹp mắt, và chân thật nhất phù hợp với ngữ cảnh mới.
    *   **TỰ TƯ DUY VỀ TƯƠNG QUAN KÍCH THƯỚC (SMART DIMENSIONAL SCALING)**: Bạn hãy tự suy luận và tính toán tương quan kích thước, tỉ lệ, chiều rộng, chiều cao của vật phẩm decor so với sản phẩm chính và bối cảnh xung quanh sao cho hợp lý và thực tế nhất.
    *   **TÁO TẠO VÀ TÍCH HỢP CHÂN THẬT (REALISTIC RE-RENDERING & INTEGRATION)**: Khi đưa vật thể decor vào bối cảnh, hãy vẽ lại và hòa trộn nó thật chân thật bằng cách điều chỉnh độ sáng, bóng đổ (shadows), bóng tiếp xúc (contact shadows) trực tiếp dưới chân vật thể, phản chiếu ánh sáng và phối cảnh 3D sao cho nó như một vật thể thực tế được đặt trong không gian đó (tuyệt đối không giống sticker 2D dán đè lên).`;
    }
    
    if (textDecorPrompt || imageDecorPrompt) {
        combinedDecorationsPrompt = [textDecorPrompt, imageDecorPrompt].filter(Boolean).join('\n');
    }
    // --- End Build Decorations Prompt ---

    if (workflow === 'decor' || promptStyle === 'Không có') {
        let basePrompt = PROMPT_TEMPLATE_ADD_DECOR_ONLY;

        let finalDecorationsInstruction: string;
        if (combinedDecorationsPrompt) {
            finalDecorationsInstruction = `**BƯỚC 2: THÊM CÁC YẾU TỐ BỔ SUNG**
*   Thêm các yếu tố được liệt kê dưới đây vào ảnh gốc.
*   **QUY TẮC SẮP ĐẶT THÔNG MINH (INTERPRETATION & LAYOUT RULE)**:
    *   **Phân tích ngữ nghĩa (Semantic Analysis)**: Đọc kỹ mô tả của từng vật phẩm để hiểu bản chất của nó.
    *   **QUY TẮC ĐẶC BIỆT - DECOR CÓ CẤT GIỮ TRONG VẬT ĐỂ DÀNH**: Nếu một vật phẩm decor được cung cấp là một hình ảnh có chứa vật nâng đỡ/gá đỡ đi kèm (những vật thể đi kèm để cầm hoặc giữ sản phẩm), hãy tuân thủ nghiêm ngặt các quy tắc sau:
        *   **COI LÀ MỘT VẬT THỂ DUY NHẤT**: Coi toàn bộ hình ảnh decor đó (bao gồm cả vật nâng đỡ và vật thể chính) là MỘT vật thể trang trí duy nhất.
        *   **KHÔNG TẠO MỚI HAY THAY THẾ**: **KHÔNG** được tạo ra một vật thể hỗ trợ mới từ mô tả văn bản. **KHÔNG** được thay thế sản phẩm gốc bằng vật thể trong ảnh decor. Nhiệm vụ của bạn chỉ là đặt nguyên vẹn ảnh decor đó vào bối cảnh gốc.
        *   **TÍCH HỢP LIỀN MẠCH VÀ HỢP LÝ**: Ghép vật thể decor này vào bối cảnh gốc một cách tự nhiên. **QUAN TRỌNG NHẤT**: Vị trí đặt phải hợp lý về mặt vật lý và bố cục. **KHÔNG** tạo ra hình ảnh có vật nâng đỡ lơ lửng vô nghĩa giữa không trung. Nó phải được đặt trên một bề mặt, hoặc ở một vị trí có ý nghĩa trong bối cảnh. Tuân thủ tất cả các quy tắc về ánh sáng, bóng đổ, và tỷ lệ đã được nêu.
    *   **Nếu là một cụm/nhóm (Cohesive Group)**: Khi mô tả chứa các từ như 'một cụm', 'một chùm', 'một bó', 'một đống', hãy coi đó là MỘT thực thể duy nhất. Các thành phần bên trong phải được liên kết chặt chẽ, xếp chồng, và tương tác với nhau một cách tự nhiên (ví dụ: một chùm nho).
    *   **Nếu là nhiều vật thể riêng lẻ (Multiple Individuals)**: Khi mô tả chỉ số lượng như 'vài', 'nhiều', hoặc danh từ số nhiều (ví dụ: 'những chiếc ô tô đồ chơi'), hãy sắp đặt chúng như các vật thể riêng biệt. **QUAN TRỌNG**: Sắp đặt chúng một cách ngẫu nhiên có chủ đích (organized chaos) - thay đổi nhẹ về góc quay, vị trí, và khoảng cách để tạo ra một bố cục tự nhiên, tránh sự lặp lại máy móc.
*   **QUY TẮC SẮP ĐẶT HÀI HÒA**:
    *   **BỐ CỤC THẨM MỸ**: Đặt các vật phẩm decor một cách tự nhiên và có chủ ý xung quanh sản phẩm để tạo ra một bố cục cân đối, hài hòa và đẹp mắt. Chúng cần có sự tương tác thị giác, như thể chúng thuộc cùng một khung cảnh được sắp đặt cẩn thận.
    *   **LÀM NỔI BẬT SẢN PHẨM CHÍNH**: Sắp đặt các vật phẩm decor để làm nổi bật sản phẩm chính, không phải để cạnh tranh hay che khuất nó. **KHÔNG** che khuất các chi tiết quan trọng, logo, hoặc đặc điểm nhận dạng của sản phẩm.
${combinedDecorationsPrompt}`;
        } else {
            // No direct decor items. Acknowledge this neutrally so the reference object prompt can take precedence.
            finalDecorationsInstruction = `**BƯỚC 2: XỬ LÝ CÁC YẾU TỐ BỔ SUNG**
*   Không có vật phẩm trang trí (decor) trực tiếp nào được yêu cầu.`;
        }
        
        basePrompt = basePrompt.replace("{decorationsSection}", finalDecorationsInstruction);
        constructedPrompt = basePrompt;

    } else { // background workflow
        let fullDecorSection: string;
        if(combinedDecorationsPrompt) {
            fullDecorSection = `**BƯỚC 2.5 (VỚI ẢNH PHONG CÁCH) / BƯỚC 2.5 (VỚI PROMPT VĂN BẢN): THÊM CÁC YẾU TỐ TRANG TRÍ (DECOR)**
*   Nếu được yêu cầu, thêm các vật thể sau vào cảnh một cách tự nhiên, hợp lý, và có tính thẩm mỹ cao, sau khi nền đã được dựng xong.
*   **QUY TẮC SẮP ĐẶT THÔNG MINH (INTERPRETATION & LAYOUT RULE)**:
    *   **Phân tích ngữ nghĩa (Semantic Analysis)**: Đọc kỹ mô tả của từng vật phẩm decor để hiểu bản chất của nó.
    *   **QUY TẮC ĐẶC BIỆT - DECOR CÓ CẤT GIỮ TRONG VẬT ĐỂ DÀNH**: Nếu một vật phẩm decor được cung cấp là một hình ảnh có chứa vật nâng đỡ/gá đỡ đi kèm (những vật thể đi kèm để cầm hoặc giữ sản phẩm), hãy tuân thủ nghiêm ngặt các quy tắc sau:
        *   **COI LÀ MỘT VẬT THỂ DUY NHẤT**: Coi toàn bộ hình ảnh decor đó (bao gồm cả vật nâng đỡ và vật thể chính) là MỘT vật thể trang trí duy nhất.
        *   **KHÔNG TẠO MỚI HAY THAY THẾ**: **KHÔNG** được tạo ra một vật thể hỗ trợ mới từ mô tả văn bản. **KHÔNG** được thay thế sản phẩm gốc bằng vật thể trong ảnh decor. Nhiệm vụ của bạn chỉ là đặt nguyên vẹn ảnh decor đó vào bối cảnh gốc.
        *   **TÍCH HỢP LIỀN MẠCH VÀ HỢP LÝ**: Ghép vật thể decor này vào bối cảnh gốc một cách tự nhiên. **QUAN TRỌNG NHẤT**: Vị trí đặt phải hợp lý về mặt vật lý và bố cục. **KHÔNG** tạo ra hình ảnh có vật nâng đỡ lơ lửng vô nghĩa giữa không trung. Nó phải được đặt trên một bề mặt, hoặc ở một vị trí có ý nghĩa trong bối cảnh. Tuân thủ tất cả các quy tắc về ánh sáng, bóng đổ, và tỷ lệ đã được nêu.
    *   **Nếu là một cụm/nhóm (Cohesive Group)**: Khi mô tả chứa các từ như 'một cụm', 'một chùm', 'một bó', 'một đống', hãy coi đó là MỘT thực thể duy nhất. Các thành phần bên trong phải được liên kết chặt chẽ, xếp chồng, và tương tác với nhau một cách tự nhiên (ví dụ: một chùm nho).
    *   **Nếu là nhiều vật thể riêng lẻ (Multiple Individuals)**: Khi mô tả chỉ số lượng như 'vài', 'nhiều', hoặc danh từ số nhiều (ví dụ: 'những chiếc ô tô đồ chơi'), hãy sắp đặt chúng như các vật thể riêng biệt. **QUAN TRỌNG**: Sắp đặt chúng một cách ngẫu nhiên có chủ đích (organized chaos) - thay đổi nhẹ về góc quay, vị trí, và khoảng cách để tạo ra một bố cục tự nhiên, tránh sự lặp lại máy móc.
*   **QUY TẮC SẮP ĐẶT HÀI HÒA VÀ TƯƠNG TÁC**:
    *   **ĐỊNH HƯỚNG 3D**: **KHÔNG** đặt các vật thể decor như hình dán 2D. Luôn xoay và nghiêng nhẹ chúng để trông tự nhiên trong không gian 3D.
    *   **LÀM NỔI BẬT SẢN PHẨM CHÍNH**: Sắp đặt decor để tôn vinh sản phẩm, **KHÔNG** được che khuất các chi tiết quan trọng.
    *   **TƯƠNG TÁC TINH TẾ**: Các vật phẩm decor phải tương tác vật lý với sản phẩm và môi trường (ví dụ: tựa vào, đổ bóng nhẹ lên nhau, lún vào bề mặt mềm).
*   **ĐÚNG TỶ LỆ VÀ PHỐI CẢNH**: Các vật thể mới phải có kích thước và góc độ phù hợp với phối cảnh của ảnh gốc.
${combinedDecorationsPrompt}`;
        } else {
            fullDecorSection = "";
        }
        
        const promptTemplate = styleImage 
            ? PROMPT_TEMPLATE_WITH_STYLE_IMAGE 
            : (pickedColor || CATEGORIZED_STYLES.find(c => c.category === "Studio Màu Trơn")?.styles.includes(promptStyle))
                ? PROMPT_TEMPLATE_SOLID_COLOR_STUDIO
                : PROMPT_TEMPLATE;

        let tempPrompt = promptTemplate.replace("{decorationsPrompt}", fullDecorSection);
        // Translate visual style brand names to high-quality descriptive prompts
        const actualPromptStyle = BACK_CORRESPONDING_PROMPTS[promptStyle] || promptStyle;
        const enhancedPromptStyle = enhancePromptWithPhysics(actualPromptStyle, promptStyle, lightingPreset);
        
        if (styleImage) {
          const isGenericStyle = promptStyle === 'Phong cách từ ảnh tham chiếu';
          const styleDesc = isGenericStyle 
            ? "" 
            : `\n\nĐồng thời, bối cảnh nền mới PHẢI vẽ đúng chi tiết mô tả sau để đảm bảo độ đồng nhất:\n- Mô tả chi tiết: ${enhancedPromptStyle}`;
          tempPrompt = tempPrompt.replace("{styleDescriptionSection}", styleDesc);
        }

        constructedPrompt = tempPrompt.replace("{promptStyle}", pickedColor ? `màu hex ${pickedColor}` : enhancedPromptStyle);
    }
  }

  constructedPrompt = constructedPrompt.replace("{referencePromptSection}", referencePromptSection);
  
  if (shouldEnhanceAndRetouch && promptStyle !== "Cải thiện hình ảnh & Retouch Studio") {
    constructedPrompt = constructedPrompt + "\n\n" + PROMPT_TEMPLATE_STUDIO_RETOUCH_WITH_BACKGROUND;
  }

  if (shouldClean && !(utilityStylesMap[promptStyle] && workflow === 'background')) {
      constructedPrompt = PROMPT_PREFIX_CLEAN + constructedPrompt;
  }

  // The prompt should be the first part to instruct the model on how to process the following images.
  parts.unshift({ text: constructedPrompt });

  try {
    const response = await ai.models.generateContent({
        model: model,
        contents: { parts },
        config: {
            responseModalities: [Modality.IMAGE],
            seed: seed,
            ...(resolvedAspectRatio || imageSize ? {
              imageConfig: {
                ...(resolvedAspectRatio ? { aspectRatio: resolvedAspectRatio } : {}),
                ...(imageSize && model !== 'gemini-2.5-flash-image' ? { imageSize } : {}),
              }
            } : {}),
            safetySettings: [
              { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
              { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
              { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
              { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
            ],
        },
    });

    // Check for prompt-level blocks first
    if (response.promptFeedback?.blockReason) {
      throw new Error(`Yêu cầu của bạn đã bị chặn vì lý do: ${response.promptFeedback.blockReason}. Vui lòng điều chỉnh lại yêu cầu.`);
    }

    const candidate = response.candidates?.[0];

    // Check if a candidate was returned. If not, check for other reasons.
    if (!candidate) {
      throw new Error('AI không trả về bất kỳ kết quả nào. Phản hồi có thể trống.');
    }

    // If the candidate exists but content is missing, it's often a safety issue.
    if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
      if (candidate.finishReason === 'SAFETY') {
        const blockedCategories = candidate.safetyRatings?.filter(r => r.blocked).map(r => r.category.replace('HARM_CATEGORY_', '')).join(', ') || 'Không rõ';
        throw new Error(`Tạo ảnh bị chặn do vi phạm chính sách an toàn. Các danh mục bị ảnh hưởng: ${blockedCategories}. Vui lòng thử một mô tả khác.`);
      }
      if (candidate.finishReason === 'NO_IMAGE') {
         throw new Error('AI từ chối tạo ảnh cho yêu cầu này (Lỗi NO_IMAGE). Điều này thường xảy ra khi mô tả hoặc hình ảnh đầu vào vi phạm các chính sách hạn chế của Google (ví dụ: liên quan đến con người, trẻ em, hoặc bản quyền). Vui lòng thử lại với hình ảnh hoặc mô tả khác.');
      }
      if (candidate.finishReason) {
          throw new Error(`Quá trình tạo ảnh đã bị dừng vì: ${candidate.finishReason}.`);
      }
      throw new Error('Phản hồi từ AI không chứa nội dung hợp lệ.');
    }

    // Find the image data in the parts
    for (const part of candidate.content.parts) {
        if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            return base64ImageBytes;
        }
    }
    
    // If no image part was found after all checks
    throw new Error('Không tìm thấy dữ liệu hình ảnh trong phản hồi từ AI.');

  } catch (error: any) {
      console.error("Lỗi khi gọi Gemini API:", error);

      // Tự động chuyển đổi sang gemini-2.5-flash-image nếu gemini-3.1-flash-image hoặc gemini-3.1-flash-lite-image bị chặn bởi bộ lọc an toàn hoặc lỗi NO_IMAGE
      if (model === 'gemini-3.1-flash-image' || model === 'gemini-3.1-flash-lite-image') {
        const errMsg = error.message || "";
        if (errMsg.includes("NO_IMAGE") || errMsg.includes("safety") || errMsg.includes("chặn") || errMsg.includes("SAFETY") || errMsg.includes("vi phạm")) {
          console.warn(`Thử nghiệm với ${model} bị chặn hoặc lỗi NO_IMAGE. Đang tự động chuyển sang gemini-2.5-flash-image...`);
          try {
            return await generateImageWithNewBackground(
              base64ImageData,
              mimeType,
              promptStyle,
              seed,
              decorations,
              customDecorImages,
              referenceObjects,
              referenceDescription,
              shouldClean,
              workflow,
              pickedColor,
              styleImage,
              'gemini-2.5-flash-image',
              aspectRatio,
              imageSize,
              lightingPreset,
              shouldEnhanceAndRetouch
            );
          } catch (retryError: any) {
            console.error("Lỗi khi tự động chuyển đổi sang Gemini 2.5 Flash Image:", retryError);
            throw retryError;
          }
        }
      }
      
      // Handle "Requested entity was not found" which can happen with API key issues
      if (error.message?.includes("Requested entity was not found")) {
        throw new Error("Lỗi xác thực API Key. Vui lòng chọn lại API Key trả phí (Paid Project) để tiếp tục.");
      }

      if (error instanceof Error) {
        throw error;
      }
      
      throw new Error('Đã xảy ra lỗi không xác định khi giao tiếp với AI.');
  }
};

/**
 * Automatically analyzes the product image and generates an optimized landscape background prompt.
 * @param base64ImageData The product image base64 data.
 * @param mimeType The image mime type.
 * @returns A promise of a highly descriptive prompt in Vietnamese.
 */
export const analyzeAndOptimizePrompt = async (
  base64ImageData: string,
  mimeType: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY });
  const model = 'gemini-3.6-flash';

  const prompt = `Bạn là một chuyên gia thiết kế bối cảnh nhiếp ảnh sản phẩm AI chuyên nghiệp.
Hãy phân tích kỹ hình dáng, màu sắc, thể loại và ánh sáng của sản phẩm trong bức ảnh này.
Từ đó, hãy sáng tạo ra một prompt mô tả bối cảnh phong cảnh nền phù hợp nhất với sản phẩm này, giúp tôn vinh sản phẩm và có chất lượng nghệ thuật cao sánh ngang với phông nền chụp studio chuyên nghiệp.

Yêu cầu về Prompt đầu ra:
1. Viết hoàn toàn bằng tiếng Việt tự nhiên, cô đọng, giàu hình ảnh mô tả.
2. Mô tả rõ bề mặt đặt sản phẩm (bàn gỗ mộc, bục đá marble trắng, khối đá nhám tự nhiên, thảm dã ngoại, v.v.) và bối cảnh xung quanh (nắng nhẹ qua kẽ lá, hậu cảnh mờ nhòe nhẹ nhàng, cỏ xanh, hoặc không gian studio mộc mạc tối giản).
3. Đảm bảo mô tả ánh sáng tự nhiên tinh tế, hòa hợp với sản phẩm.
4. KHÔNG chứa các từ ngữ hướng dẫn cho AI như "hãy đặt", "giữ nguyên", "không thay đổi", chỉ mô tả bối cảnh bãi nền trực tiếp.
5. CHỈ trả về đúng 1-2 câu prompt mô tả bối cảnh hoàn chỉnh, không kèm theo lời chào, tiêu đề hay bất kỳ giải thích nào thêm.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: [
        {
          inlineData: {
            data: base64ImageData,
            mimeType: mimeType,
          },
        },
        prompt
      ],
    });

    const text = response.text?.trim() || "";
    if (!text) {
      throw new Error("Không nhận được phản hồi phân tích từ AI.");
    }
    return text;
  } catch (error: any) {
    console.error("Lỗi khi tự động tối ưu bối cảnh:", error);
    if (error.message?.includes("Requested entity was not found")) {
      throw new Error("Lỗi xác thực API Key. Vui lòng chọn lại API Key trả phí (Paid Project) để tiếp tục.");
    }
    throw error;
  }
};

export interface FeedbackAnalysisItem {
  rating: 'like' | 'dislike';
  promptStyle?: string;
  workflow?: 'background' | 'decor';
  lightingPreset?: string;
  pickedColor?: string | null;
  decorations?: string[];
  originalName?: string;
}

/**
 * Compiles rated history items, analyzes user preferences, and generates design strategies & custom prompts.
 */
export const analyzeFeedbackAndFormulateStrategy = async (
  feedbackItems: FeedbackAnalysisItem[]
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY });
  const model = 'gemini-3.6-flash';

  const feedbackSummary = feedbackItems.map((item, idx) => {
    return `${idx + 1}. [ĐÁNH GIÁ: ${item.rating.toUpperCase()}]
- Phong cách bối cảnh: ${item.promptStyle || 'Không rõ'}
- Quy trình (Workflow): ${item.workflow === 'decor' ? 'Thêm vật thể trang trí (Decor)' : 'Thay đổi hình nền (Background)'}
- Preset ánh sáng: ${item.lightingPreset || 'Mặc định'}
- Màu nền đơn sắc (nếu có): ${item.pickedColor || 'Không'}
- Vật phẩm trang trí thêm: ${item.decorations && item.decorations.length > 0 ? item.decorations.join(', ') : 'Không'}
- Tên sản phẩm: ${item.originalName || 'Sản phẩm gốc'}`;
  }).join('\n\n');

  const prompt = `Bạn là một Chuyên gia Cố vấn Mỹ thuật và Chiến lược Thiết kế Hình ảnh Sản phẩm bằng AI.
Nhiệm vụ của bạn là phân tích danh sách các bức ảnh đã tạo mà người dùng đã ĐÁNH GIÁ (Thích - Like / Không thích - Dislike) để tìm ra xu hướng thẩm mỹ của họ, từ đó đề xuất CHIẾN LƯỢC SÁNG TẠO và các PROMPT GỢI Ý tối ưu nhất.

Dưới đây là danh sách lịch sử đánh giá của người dùng:
"""
${feedbackSummary}
"""

Hãy tạo một báo cáo phân tích và đề xuất chiến lược bằng tiếng Việt theo định dạng Markdown với các phần sau:

### 1. 📊 Phân tích xu hướng sở thích (Preferences Analysis)
- Đúc kết xem người dùng thích phong cách bối cảnh nào (thiên nhiên, studio đơn sắc, mộc mạc bàn gỗ, hay hiện đại)?
- Nhận xét về sự kết hợp ánh sáng (Preset ánh sáng nào được ưa chuộng hơn)?
- Nhận xét về việc sử dụng vật liệu trang trí (decor) và sự phối màu nền.
- Lý giải tại sao các ảnh bị "Dislike" lại không phù hợp với gu thẩm mỹ của người dùng.

### 2. 💡 Đề xuất Chiến lược Thiết kế Phù hợp
- Đề xuất loại bối cảnh, chất liệu bề mặt và bố cục bám sát gu thẩm mỹ đã thích của người dùng.
- Đề xuất preset ánh sáng tối ưu nhất cho nhóm sản phẩm này.
- Gợi ý cách phối kết hợp các vật thể trang trí (decor) bổ trợ để tăng độ chân thật mà không làm lu mờ sản phẩm.

### 3. 🎯 Danh sách 3 Prompt tối ưu gợi ý (Sẵn sàng sử dụng)
Hãy viết ra 3 prompt bối cảnh (phong cảnh nền) cực kỳ chi tiết, chất lượng cao bằng tiếng Việt, được may đo riêng dựa trên sở thích của họ. Mỗi prompt hãy định dạng rõ:
- **Phong cách**: [Tên phong cách]
- **Mô tả bối cảnh**: [Đoạn mô tả chi tiết bằng tiếng Việt để người dùng copy]
- **Lý do đề xuất**: [Tại sao prompt này lại khớp gu thẩm mỹ của họ]

Yêu cầu trình bày:
- Viết văn phong chuyên nghiệp, truyền cảm hứng, dễ hiểu, giàu tính nghệ thuật hình ảnh.
- Sử dụng cấu trúc Markdown đẹp mắt, có bullet points rõ ràng.
- Giữ câu chữ cô đọng nhưng chứa đầy đủ thông tin hữu ích và chiến lược thực tế.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: [prompt],
    });

    const text = response.text?.trim() || "";
    if (!text) {
      throw new Error("Không nhận được phân tích phản hồi từ AI.");
    }
    return text;
  } catch (error: any) {
    console.error("Lỗi khi phân tích phản hồi đánh giá:", error);
    if (error.message?.includes("Requested entity was not found")) {
      throw new Error("Lỗi xác thực API Key. Vui lòng chọn lại API Key trả phí (Paid Project) để tiếp tục.");
    }
    throw error;
  }
};

