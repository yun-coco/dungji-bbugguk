-- 실제 학교·시설·게시판 값. 운영 DB에만 넣고, 로컬과 beta에는 가상 데이터(seed.sql)를 쓴다.
-- 값의 근거와 확인 결과는 docs/app/MVP/4. SCHOOLS_AND_RESIDENCES.md에 있다.
-- 고친 뒤 다시 실행하면 바뀐 값만 덮어쓴다. 줄을 지워도 DB의 줄은 지워지지 않으므로 is_active를 끈다.
begin;

create temporary table reference_school (
  name text, campus_name text, aliases text[], excluded_terms text[], latitude numeric, longitude numeric
) on commit drop;
insert into reference_school
values
  ('서울대학교', '관악캠퍼스', '{서울대}', '{연건,평창,시흥}', 37.46, 126.9525),
  ('연세대학교', '신촌캠퍼스', '{연세대}', '{국제,송도,미래,원주}', 37.560278, 126.936944),
  ('고려대학교', '서울캠퍼스', '{고려대,고대}', '{세종}', 37.589167, 127.0325),
  ('서강대학교', '서울캠퍼스', '{서강대}', '{}', 37.551111, 126.941111),
  ('성균관대학교', '인문사회과학캠퍼스', '{성균관대,성대}', '{자연과학,수원}', 37.587222, 126.994167),
  ('한양대학교', '서울캠퍼스', '{한양대}', '{ERICA,에리카,안산}', 37.556389, 127.044444),
  ('중앙대학교', '서울캠퍼스', '{중앙대,중대}', '{다빈치,안성}', 37.50489, 126.95503),
  ('경희대학교', '서울캠퍼스', '{경희대}', '{국제,수원,광릉}', 37.5967, 127.052),
  ('한국외국어대학교', '서울캠퍼스', '{한국외국어대,한국외대,외대}', '{글로벌,용인,송도}', 37.597215, 127.058537),
  ('서울시립대학교', '서울캠퍼스', '{서울시립대,시립대}', '{}', 37.583325, 127.058386);

-- 학교 이름이 있으면 대학 기숙사, 없으면 지역학사다. 도로명을 확인하지 못한 주소는 구까지만 적는다.
create temporary table reference_facility (
  name text, school_name text, operator_name text, address text, latitude numeric, longitude numeric,
  homepage_url text
) on commit drop;
insert into reference_facility
values
  ('관악학생생활관', '서울대학교', '서울대학교', '서울특별시 관악구 관악로 1', 37.461551, 126.958101, 'https://snudorm.snu.ac.kr/'),
  ('신촌 생활관', '연세대학교', '연세대학교', '서울특별시 서대문구', null, null, 'https://dorm.yonsei.ac.kr/'),
  ('안암학사', '고려대학교', '고려대학교', '서울특별시 성북구 안암로 145', 37.591348, 127.029337, 'https://dorm.korea.ac.kr/'),
  ('곤자가 국제학사', '서강대학교', '서강대학교', '서울특별시 마포구', null, null, 'https://gonzaga.sogang.ac.kr/'),
  ('벨라르미노 학사', '서강대학교', '서강대학교', '서울특별시 마포구 서강대길 18', null, null, 'https://dormitory.sogang.ac.kr/'),
  ('명륜학사', '성균관대학교', '성균관대학교', '서울특별시 종로구 성균관로 25-2', null, null, 'https://dorm.skku.edu/dorm_seoul/index.jsp'),
  ('한양대 학생생활관', '한양대학교', '한양대학교', '서울특별시 성동구 왕십리로 222', null, null, 'https://www.dormitory.hanyang.ac.kr/'),
  ('한양대 행복기숙사', '한양대학교', '한양대학교', '서울특별시 성동구', null, null, 'https://www.dormitory.hanyang.ac.kr/'),
  ('블루미르홀', '중앙대학교', '중앙대학교', '서울특별시 동작구 흑석로 84', null, null, 'https://dormitory.cau.ac.kr/'),
  ('퓨처하우스', '중앙대학교', '중앙대학교', '서울특별시 동작구 흑석로13마길 21', null, null, 'https://dormitory.cau.ac.kr/'),
  ('세화원', '경희대학교', '경희대학교', '서울특별시 동대문구 경희대로 26', null, null, 'https://sewhahall.khu.ac.kr/'),
  ('경희대 행복기숙사', '경희대학교', '경희대학교', '서울특별시 동대문구 경희대로 26', 37.594905, 127.054393, 'https://happydorm.khu.ac.kr/'),
  ('한국외대 국제학사', '한국외국어대학교', '한국외국어대학교', '서울특별시 동대문구 이문로 107', 37.597074, 127.057991, 'https://globeedorm.hufs.ac.kr/'),
  ('한국외대 글로벌홀', '한국외국어대학교', '한국외국어대학교', '서울특별시 동대문구 이문로 114', null, null, 'https://www.hufs.ac.kr/hufs/11314/subview.do'),
  ('서울시립대 생활관', '서울시립대학교', '서울시립대학교', '서울특별시 동대문구', null, null, 'https://dormitory.uos.ac.kr/'),
  ('내발산동 공공기숙사', null, '서울특별시와 참여 지자체', '서울특별시 강서구 내발산동 740', null, null, 'https://sangsaeng.seoul.go.kr/view/new_pages.business.resource_sangsaeng.do'),
  ('강화군 제1장학관', null, '강화군', '서울특별시 영등포구', null, null, 'https://www.ganghwa.go.kr/edu/sub/scholarship1.jsp'),
  ('강화군 제2장학관', null, '강화군', '서울특별시 중구', null, null, 'https://www.ganghwa.go.kr/edu/sub/scholarship1.jsp'),
  ('강화군 제3장학관', null, '강화군', '서울특별시 동대문구', null, null, 'https://www.ganghwa.go.kr/edu/sub/scholarship1.jsp'),
  ('옹진장학관 서울', null, '옹진군인재육성재단', '서울특별시 영등포구', null, null, 'http://www.ongjin.or.kr/index.jsp'),
  ('경기푸른미래관', null, '경기푸른미래관', '서울특별시 도봉구 우이천로 394', null, null, 'https://www.gbfh.co.kr/'),
  ('가평장학관', null, '가평군', '서울특별시 성북구 안암로9가길 73', null, null, 'https://www.gp.go.kr/supervisor/index.do'),
  ('연천장학관', null, '연천군', '서울특별시 동대문구 신설동', null, null, 'https://www.yeoncheon.go.kr/learning/contents.do?key=4698'),
  ('평택시장학관', null, '평택시', '서울특별시 강북구 도봉로 287', 37.634065, 127.023026, 'https://www.pyeongtaek.go.kr/ptjhk/main.do'),
  ('포천학사', null, '포천시', '서울특별시 강북구 덕릉로 160-1', null, null, 'https://www.pocheon.go.kr/www/contents.do?key=3384'),
  ('화성시장학관 동작나래관', null, '화성시인재육성재단', '서울특별시 동작구 성대로11길 60', 37.499981, 126.934422, 'https://hstree.org/foundation/scholarshipOperation.do'),
  ('화성시장학관 도봉나래관', null, '화성시인재육성재단', '서울특별시 도봉구 도봉로106길 30', 37.644542, 127.034332, 'https://hstree.org/foundation/scholarshipOperation.do'),
  ('강원학사 관악학사', null, '강원학사', '서울특별시 관악구 난곡로30길 61', 37.470854, 126.923676, 'https://injae.gwd.go.kr/gwd'),
  ('강원학사 도봉학사', null, '강원학사', '서울특별시 도봉구 도봉로110라길 50', 37.643969, 127.035796, 'https://injae.gwd.go.kr/gwd'),
  ('양양학사', null, '양양군', '서울특별시 서대문구', null, null, 'https://www.yangyang.go.kr/gw/portal/yyc_news_notice'),
  ('정선군 마포학사', null, '정선군', '서울특별시 마포구', null, null, 'https://www.jeongseon.go.kr/portal/partinfo/edu_employment/student_dormitory'),
  ('철원학사 서울관', null, '철원군', '서울특별시 노원구 화랑로 425-13', null, null, 'https://happyedu.cwg.go.kr/happyedu/contents.do?key=64'),
  ('충북학사 서서울관', null, '충북학사', '서울특별시 영등포구 버드나루로 125', 37.529281, 126.907245, 'https://www.cbhs.kr/main'),
  ('충북학사 동서울관', null, '충북학사', '서울특별시 중랑구 망우로 173', null, null, 'https://www.cbhs2.kr/main'),
  ('제천학사', null, '제천시', '서울특별시 성북구 안암로9가길 57', 37.582171, 127.027253, 'https://www.jecheon.go.kr/jchs/'),
  ('충청남도 서울학사관', null, '충청남도 서울학사관', '서울특별시 구로구 경인로23길 21', null, null, 'https://hs.clehrd.or.kr/kr/?MainTab=sl'),
  ('전북특별자치도 서울장학숙', null, '전북특별자치도 서울장학숙', '서울특별시 서초구 명달로9길 117-17', null, null, 'https://seoul.jbiles.or.kr/'),
  ('고창장학숙 서울관', null, '고창군', '서울특별시 관악구 승방4길 21', null, null, 'https://www.gochang.go.kr/index.gochang?menuCd=DOM_000000104002005003'),
  ('김제지평선장학숙', null, '김제사랑장학재단', '서울특별시 동대문구', null, null, 'https://www.gimjelove.kr/seoul/use.php'),
  ('남원장학숙', null, '남원시', '서울특별시 성북구', 37.58587, 127.018045, 'https://www.namwon.go.kr/depart/index.do?menuUid=ff8080818ec025eb018ec1d370dc04ad'),
  ('임실군 서울장학숙 제기동', null, '임실군애향장학회', '서울특별시 동대문구 제기동 1212', null, null, 'https://www.imsil.go.kr/injae/index.imsil?menuCd=DOM_000001102003000000'),
  ('임실군 서울장학숙 답십리동', null, '임실군애향장학회', '서울특별시 동대문구 답십리동 645-8', null, null, 'https://www.imsil.go.kr/injae/index.imsil?menuCd=DOM_000001102003000000'),
  ('전주풍남학사', null, '전주시', '서울특별시 종로구 비봉길 48', 37.613059, 126.956232, 'https://www.jeonju.go.kr/wansangu/index.9is?contentUid=ff8080818990c349018b041ad2ff3c22'),
  ('남도학숙 동작관', null, '남도학숙', '서울특별시 동작구', null, null, 'https://ndhs.or.kr/site/main/home'),
  ('남도학숙 은평관', null, '남도학숙', '서울특별시 은평구', null, null, 'https://ndhs.or.kr/site/main/home'),
  ('강진군학사', null, '강진군', '서울특별시 마포구', null, null, 'https://www.gangjin.go.kr/www/government/news/notice'),
  ('구례학사', null, '구례장학회', '서울특별시 영등포구 디지털로 394', null, null, 'https://www.guryejh.com/default/04/03.php?topmenu=4&left=3'),
  ('여수학숙', null, '여수시', '서울특별시 도봉구 도봉로104길 91-19', null, null, 'https://www.yeosu.go.kr/www/sphere/edu/stay'),
  ('서울군위학사', null, '군위군', '서울특별시 강동구', null, null, 'https://www.gunwi.go.kr/'),
  ('서울 구미학숙', null, '구미학숙', '서울특별시 성북구 보문로32길 30', null, null, 'http://www.gumigh.or.kr/gumigh/sub_page.php?page_idx=17'),
  ('서울 문경학사 본관', null, '문경시장학회', '서울특별시 강북구 삼양로81길 33', null, null, 'https://www.gbmg.go.kr/portalsub/scholarship/contents.do?mId=0301000000'),
  ('서울 문경학사 신관', null, '문경시장학회', '서울특별시 강북구 인수봉로38길 9', null, null, 'https://www.gbmg.go.kr/portalsub/scholarship/contents.do?mId=0301000000'),
  ('영덕학사', null, '영덕군', '서울특별시 종로구 경희궁3나길 18-4', null, null, 'https://www.yd.go.kr/?page_id=752'),
  ('영양학사', null, '영양군', '서울특별시 성북구 한천로 550', null, null, 'https://www.yyg.go.kr/www/welfare/education_culture/edu_support/yy_dormitory'),
  ('영천학사', null, '영천시장학회', '서울특별시 동대문구', null, null, 'https://www.ycsf.or.kr/business/college.php?selectmenu=5'),
  ('울진학사', null, '울진학사', '서울특별시 동대문구 이문로 172', null, null, 'https://www.ujhs.or.kr/'),
  ('재경청송학사', null, '청송군인재육성장학회', '서울특별시 동대문구', null, null, 'http://csjanghak.or.kr/board/index.php'),
  ('포항학사', null, '포항시장학회', '서울특별시 동대문구', null, null, 'https://www.phsjhh.org/'),
  ('남명학사 서울관', null, '남명학사', '서울특별시 강남구 자곡로 116', 37.471556, 127.096565, 'https://new.nmhs.or.kr/seoul/index.do?siteCd=002'),
  ('탐라영재관', null, '제주특별자치도개발공사', '서울특별시 강서구 가양동', null, null, 'https://tamna.jpdc.co.kr/'),
  ('탐라하우스 동대문구', null, '제주특별자치도개발공사', '서울특별시 동대문구', null, null, 'https://tamna.jpdc.co.kr/'),
  ('탐라하우스 동작구', null, '제주특별자치도개발공사', '서울특별시 동작구', null, null, 'https://tamna.jpdc.co.kr/');

-- 모집 글을 직접 확인한 게시판만 켠다.
create temporary table reference_board (
  operator_name text, name text, list_url text, is_active boolean, facility_names text[]
) on commit drop;
insert into reference_board
values
  ('서울대학교', '입주·퇴거 학생', 'https://snudorm.snu.ac.kr/%ea%b3%b5%ec%a7%80%c2%b7%ec%95%8c%eb%a6%bc/%ec%9e%85%ec%a3%bc%c2%b7%ed%87%b4%ea%b1%b0/%ed%95%99%ec%83%9d/', true, array['관악학생생활관']),
  ('고려대학교', '안암학사 공지사항', 'https://dorm.korea.ac.kr/front/board/1/post', true, array['안암학사']),
  ('서강대학교', '곤자가 국제학사 공지사항', 'https://gonzaga.sogang.ac.kr/home/sub04/index.jsp?board_nm=notice', true, array['곤자가 국제학사']),
  ('서강대학교', '벨라르미노 입사 및 퇴사 공지', 'https://dormitory.sogang.ac.kr/sgdormitory/3947/subview.do', true, array['벨라르미노 학사']),
  ('성균관대학교', '명륜학사 공지사항', 'https://dorm.skku.edu/dorm_seoul/notice/notice_all.jsp', true, array['명륜학사']),
  ('한양대학교', '학생생활관 공지사항', 'https://www.dormitory.hanyang.ac.kr/html/info/notice?tb_name=direct_notice', true, array['한양대 학생생활관']),
  ('한양대학교', '행복기숙사 공지사항', 'https://www.dormitory.hanyang.ac.kr/html/happydm/notice?tb_name=happy_notice', true, array['한양대 행복기숙사']),
  ('중앙대학교', '생활관 공지사항', 'https://dormitory.cau.ac.kr/community.php?mid=m05_01_01', true, array['블루미르홀', '퓨처하우스']),
  ('경희대학교', '세화원 공지사항', 'https://sewhahall.khu.ac.kr/contents/bbs/bbs_list.html?bbs_cls_cd=005001', true, array['세화원']),
  ('경희대학교', '행복기숙사 공지사항', 'https://happydorm.khu.ac.kr/60/6010.do', true, array['경희대 행복기숙사']),
  ('한국외국어대학교', '국제학사 공지사항', 'https://globeedorm.hufs.ac.kr/globeedorm/14251/subview.do', true, array['한국외대 국제학사']),
  ('한국외국어대학교', '대학 공지사항', 'https://www.hufs.ac.kr/hufs/11281/subview.do', true, array['한국외대 글로벌홀']),
  ('옹진군인재육성재단', '공지사항', 'http://www.ongjin.or.kr/community/announcement/index.jsp', true, array['옹진장학관 서울']),
  ('경기푸른미래관', '공지사항', 'https://www.gbfh.co.kr/0401/board/notice/', true, array['경기푸른미래관']),
  ('가평군', '장학관 공지사항', 'https://www.gp.go.kr/supervisor/selectBbsNttList.do?bbsNo=504&key=2026', true, array['가평장학관']),
  ('연천군', '장학관 공지사항', 'https://www.yeoncheon.go.kr/learning/selectBbsNttList.do?bbsNo=58&key=3863', true, array['연천장학관']),
  ('평택시', '장학관 공지사항', 'https://www.pyeongtaek.go.kr/ptjhk/contents.do?mid=0401000000', true, array['평택시장학관']),
  ('화성시인재육성재단', '공지사항', 'https://hstree.org/news/notice.do', true, array['화성시장학관 동작나래관', '화성시장학관 도봉나래관']),
  ('강원학사', '공지사항', 'https://injae.gwd.go.kr/gwd/haksa_communication/haksa_notice', true, array['강원학사 관악학사', '강원학사 도봉학사']),
  ('양양군', '공지사항', 'https://www.yangyang.go.kr/gw/portal/yyc_news_notice', true, array['양양학사']),
  ('충북학사', '서서울관 공지사항', 'https://www.cbhs.kr/0000116', true, array['충북학사 서서울관']),
  ('충북학사', '동서울관 공지사항', 'https://www.cbhs2.kr/0000007', true, array['충북학사 동서울관']),
  ('제천시', '제천학사 공지사항', 'https://www.jecheon.go.kr/jchs/bbs/board.php?bo_table=s4_1', true, array['제천학사']),
  ('충청남도 서울학사관', '공지사항', 'https://hs.clehrd.or.kr/kr/html/sub02/0202.html', true, array['충청남도 서울학사관']),
  ('고창군', '장학숙 공지사항', 'https://www.gochang.go.kr/index.gochang?menuCd=DOM_000000104002009000', true, array['고창장학숙 서울관']),
  ('남원시', '장학숙 공지사항', 'https://www.namwon.go.kr/depart/index.9is?menuUid=ff8080818ec025eb018ec19fa66402e5', true, array['남원장학숙']),
  ('임실군애향장학회', '공지사항', 'https://www.imsil.go.kr/injae/board/list.imsil?boardId=BBS_0000084&menuCd=DOM_000001104001000000', true, array['임실군 서울장학숙 제기동', '임실군 서울장학숙 답십리동']),
  ('전주시', '공지사항', 'https://www.jeonju.go.kr/index.9is?contentUid=ff8080818990c349018b041a879f395a', true, array['전주풍남학사']),
  ('강진군', '공지사항', 'https://www.gangjin.go.kr/www/government/news/notice', true, array['강진군학사']),
  ('구례장학회', '공지사항', 'https://www.guryejh.com/default/05/01.php?topmenu=5&left=1', true, array['구례학사']),
  ('여수시', '공지사항', 'https://www.yeosu.go.kr/www/govt/news/notice', true, array['여수학숙']),
  ('구미학숙', '공지사항', 'http://www.gumigh.or.kr/gumigh/bbs_list.php?unsingcode1=1185858122&unsingcode2=1482852827&code=notice', true, array['서울 구미학숙']),
  ('영덕군', '공지사항', 'https://www.yd.go.kr/?page_id=752', true, array['영덕학사']),
  ('영양군', '공지사항', 'https://www.yyg.go.kr/www/organization/yyg_news/notification', true, array['영양학사']),
  ('영천시장학회', '공지사항', 'https://www.ycsf.or.kr/open/notice/list.html', true, array['영천학사']),
  ('울진학사', '공지사항', 'https://www.ujhs.or.kr/albino/bbs/board.php?bo_table=5_1', true, array['울진학사']),
  ('포항시', '공지사항', 'https://www.pohang.go.kr/portal/contents.do?mid=0201010000', true, array['포항학사']),
  ('남명학사', '서울관 공지사항', 'https://new.nmhs.or.kr/seoul/index.do?menuCode=002_003005000000', true, array['남명학사 서울관']),
  ('완주군인재육성재단', '공지사항', 'http://www.wanjuinjae.or.kr/bbs/board.php?bo_table=notice', true, array['내발산동 공공기숙사']),
  ('경산시', '공지사항', 'https://www.gbgs.go.kr/open_content/ko/page.do?mnu_uid=2160&', true, array['내발산동 공공기숙사']),
  ('강화군', '교육지원포털 공지', 'https://www.ganghwa.go.kr/edu/sub/notice.jsp', false, array['강화군 제1장학관', '강화군 제2장학관', '강화군 제3장학관']),
  ('포천시', '공지사항', 'https://www.pocheon.go.kr/www/selectBbsNttList.do?bbsNo=1090&key=3776', false, array['포천학사']),
  ('정선군', '공지사항', 'https://www.jeongseon.go.kr/portal/openadmin/adminnews/notice', false, array['정선군 마포학사']),
  ('철원군', '교육포털 공지사항', 'https://happyedu.cwg.go.kr/happyedu/selectBbsNttList.do?bbsNo=4&key=74', false, array['철원학사 서울관']),
  ('전북특별자치도 서울장학숙', '공지사항', 'https://seoul.jbiles.or.kr/bbs/board.php?bo_table=sub05_01', false, array['전북특별자치도 서울장학숙']),
  ('군위군', '공지사항', 'https://www.gunwi.go.kr/ko/page.do?mnu_uid=100&', false, array['서울군위학사']),
  ('문경시장학회', '공지사항', 'https://www.gbmg.go.kr/portalsub/scholarship/bbs/list.do?ptIdx=245&mId=0805000000', false, array['서울 문경학사 본관', '서울 문경학사 신관']),
  ('청송군', '공지사항', 'https://www.cs.go.kr/news/00002679/00002687.web', false, array['재경청송학사']),
  ('제주특별자치도개발공사', '공지사항', 'https://www.jpdc.co.kr/open/news/notice.htm', false, array['탐라영재관', '탐라하우스 동대문구', '탐라하우스 동작구']),
  ('홍천군', '공공기숙사 모집 안내', 'https://www.hongcheon.go.kr/www/selectEminwonList.do?key=278', false, array['내발산동 공공기숙사']),
  ('태안군', '공공기숙사 모집 안내', 'https://www.taean.go.kr/life/sub01_16_01.do', false, array['내발산동 공공기숙사']),
  ('고흥군', '공공기숙사 모집 안내', 'https://www.goheung.go.kr/contentsView.do?pageId=www99', false, array['내발산동 공공기숙사']),
  ('곡성군', '공공기숙사 모집 안내', 'https://www.gokseong.go.kr/board/GosiList.do?menuNo=102001003000', false, array['내발산동 공공기숙사']),
  ('광양시', '공공기숙사 모집 안내', 'https://gwangyang.go.kr/saeol/gosi.es?mid=a10909010000&type_code=01', false, array['내발산동 공공기숙사']),
  ('나주시', '공공기숙사 모집 안내', 'https://www.naju.go.kr/www/administration/notice/gosi_new', false, array['내발산동 공공기숙사']),
  ('순천시', '공공기숙사 모집 안내', 'https://www.suncheon.go.kr/kr/news/0004/0005/0001/', false, array['내발산동 공공기숙사']),
  ('김천시', '공공기숙사 모집 안내', 'https://www.gc.go.kr/portal/saeol/gosi/list.do?mId=1202180100', false, array['내발산동 공공기숙사']),
  ('상주시', '공공기숙사 모집 안내', 'https://www.sangju.go.kr/page/10297/10606.tc', false, array['내발산동 공공기숙사']),
  ('의성군', '공공기숙사 모집 안내', 'https://www.usc.go.kr/ko/page.do?mnu_uid=157', false, array['내발산동 공공기숙사']);

insert into public.school (name, campus_name, aliases, excluded_terms, latitude, longitude)
select * from reference_school
on conflict (name, campus_name) do update
set aliases = excluded.aliases,
    excluded_terms = excluded.excluded_terms,
    latitude = excluded.latitude,
    longitude = excluded.longitude;

-- 시설에는 겹치지 않는 칸이 없어 이름으로 만든 ID로 같은 시설을 찾는다.
insert into public.facility
  (id, type, school_id, name, operator_name, address, latitude, longitude, homepage_url)
select
  md5('facility:' || source.name)::uuid,
  case when school.id is null then 'local_hall' else 'dormitory' end,
  school.id, source.name, source.operator_name, source.address, source.latitude, source.longitude,
  source.homepage_url
from reference_facility as source
left join reference_school on reference_school.name = source.school_name
left join public.school
  on school.name = reference_school.name and school.campus_name = reference_school.campus_name
on conflict (id) do update
set type = excluded.type,
    school_id = excluded.school_id,
    operator_name = excluded.operator_name,
    address = excluded.address,
    latitude = excluded.latitude,
    longitude = excluded.longitude,
    homepage_url = excluded.homepage_url;

insert into public.board (source_type, operator_name, name, list_url, is_active)
select 'official_board', operator_name, name, list_url, is_active from reference_board
on conflict (list_url) do update
set operator_name = excluded.operator_name, name = excluded.name, is_active = excluded.is_active;

insert into public.board_facility (board_id, facility_id)
select board.id, md5('facility:' || facility_name)::uuid
from reference_board
join public.board on board.list_url = reference_board.list_url
cross join unnest(facility_names) as facility_name
on conflict do nothing;

commit;
