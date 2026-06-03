  use  digicartorio ;
  drop table transfers;

CREATE TABLE transfers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cidade VARCHAR(255),
  cns VARCHAR(50),
  delegado VARCHAR(255),
  cpf VARCHAR(50),
  tipo_repasse VARCHAR(50),
  ano_mes VARCHAR(50),

  m01 VARCHAR(50),
  m02 VARCHAR(50),
  m03 VARCHAR(50),
  m04 VARCHAR(50),
  m05 VARCHAR(50),
  m06 VARCHAR(50),
  m07 VARCHAR(50),
  m08 VARCHAR(50),
  m09 VARCHAR(50),
  m10 VARCHAR(50),
  m11 VARCHAR(50),
  m12 VARCHAR(50),
  m13 VARCHAR(50),
  m14 VARCHAR(50),
  m15 VARCHAR(50),
  m16 VARCHAR(50),
  m17 VARCHAR(50),
  m18 VARCHAR(50),
  m19 VARCHAR(50)
);

use digicartorio;
select * from transfers;
delete from transfers;

