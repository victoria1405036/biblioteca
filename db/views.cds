namespace biblioteca;

using { biblioteca.Libros, biblioteca.Prestamos, biblioteca.Resenas } from './schema';

// Vista 1: valoración media de cada libro (join + agregación + campo calculado)
define view ValoracionesPorLibro as
  select from Resenas as r
    inner join Libros as l on r.libro.ID = l.ID
  {
    key l.ID                      as libroID,
        l.titulo                  as titulo,
        l.genero                  as genero,
        count(r.ID)               as numResenas      : Integer,
        round(avg(r.puntuacion), 2) as puntuacionMedia : Decimal(3, 2),
        sum(case when r.puntuacion >= 4 then 1 else 0 end) * 100 / count(r.ID)
                                  as porcentajeRecomiendan : Integer
  }
  group by l.ID, l.titulo, l.genero;

// Vista 2: ranking de libros más prestados
define view RankingPopularidad as
  select from Prestamos as p
    inner join Libros as l on p.libro.ID = l.ID
  {
    key l.ID          as libroID,
        l.titulo      as titulo,
        count(p.ID)   as vecesPrestado : Integer,
        case
          when count(p.ID) >= 4 then 'Muy popular'
          when count(p.ID) >= 2 then 'Popular'
          else 'Poco prestado'
        end           as popularidad : String(20)
  }
  group by l.ID, l.titulo
  order by vecesPrestado desc;
